using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Mixe.Api.Data;
using Mixe.Api.Models;
using Mixe.Api.Options;
using Npgsql;

namespace Mixe.Api.Services;

/// <summary>
/// Access and refresh tokens issued for one authenticated browser session.
/// </summary>
/// <param name="AccessToken">Short-lived JWT sent in the Authorization header.</param>
/// <param name="AccessTokenExpiresAtUtc">UTC expiry of the access token.</param>
/// <param name="RefreshToken">Long-lived raw token written to an HttpOnly cookie.</param>
/// <param name="RefreshTokenExpiresAtUtc">UTC expiry of the refresh token.</param>
/// <param name="RememberMe">Whether the session uses the extended lifetime.</param>
public sealed record AuthTokens(
    string AccessToken,
    DateTimeOffset AccessTokenExpiresAtUtc,
    string RefreshToken,
    DateTimeOffset RefreshTokenExpiresAtUtc,
    bool RememberMe);

/// <summary>
/// Issues, rotates, and revokes login sessions.
/// </summary>
public interface IAuthSessionService
{
    /// <summary>
    /// Creates a new access token and refresh session.
    /// </summary>
    Task<AuthTokens> CreateSessionAsync(
        UserEntity user,
        bool rememberMe,
        HttpContext context,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Rotates the refresh cookie into a fresh access token and session.
    /// </summary>
    /// <returns>Null when the cookie is missing, expired, or already used.</returns>
    Task<AuthTokens?> RotateSessionAsync(
        HttpContext context,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Revokes the current refresh session and clears the cookie.
    /// </summary>
    Task RevokeCurrentSessionAsync(
        HttpContext context,
        CancellationToken cancellationToken = default);
}

/// <summary>
/// JWT plus rotating refresh-cookie implementation of <see cref="IAuthSessionService"/>.
/// </summary>
public sealed class AuthSessionService : IAuthSessionService
{
    private const string RefreshCookiePath = "/api/v1/auth";
    private const string SessionIdClaim = "sid";

    private readonly MixeDbContext _db;
    private readonly ITokenHasher _hasher;
    private readonly IOptions<AuthSessionOptions> _options;

    /// <summary>
    /// Creates the session service.
    /// </summary>
    public AuthSessionService(
        MixeDbContext db,
        ITokenHasher hasher,
        IOptions<AuthSessionOptions> options)
    {
        _db = db;
        _hasher = hasher;
        _options = options;
    }

    /// <inheritdoc />
    public async Task<AuthTokens> CreateSessionAsync(
        UserEntity user,
        bool rememberMe,
        HttpContext context,
        CancellationToken cancellationToken = default)
    {
        var now = DateTimeOffset.UtcNow;
        var refreshToken = _hasher.CreateToken();
        var refreshExpiresAtUtc = now.AddDays(rememberMe
            ? _options.Value.RememberMeDays
            : _options.Value.RefreshTokenDays);

        var session = new UserSessionEntity
        {
            Id = Guid.NewGuid(),
            SessionFamilyId = Guid.NewGuid(),
            UserId = user.Id,
            RefreshTokenHash = _hasher.Hash(refreshToken),
            ExpiresAtUtc = refreshExpiresAtUtc,
            RememberMe = rememberMe,
            UserAgent = context.Request.Headers.UserAgent.ToString(),
            LastUsedAtUtc = now
        };

        var accessToken = CreateAccessToken(user, now, session.Id);

        _db.UserSessions.Add(session);
        await _db.SaveChangesAsync(cancellationToken);

        AppendRefreshCookie(context, refreshToken, refreshExpiresAtUtc);

        return new AuthTokens(
            accessToken.Token,
            accessToken.ExpiresAtUtc,
            refreshToken,
            refreshExpiresAtUtc,
            rememberMe);
    }

    /// <inheritdoc />
    public async Task<AuthTokens?> RotateSessionAsync(
        HttpContext context,
        CancellationToken cancellationToken = default)
    {
        var rawToken = context.Request.Cookies[_options.Value.CookieName];
        if (string.IsNullOrWhiteSpace(rawToken))
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        var tokenHash = _hasher.Hash(rawToken);

        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

        var sessionFamilyId = await _db.UserSessions
            .Where(item => item.RefreshTokenHash == tokenHash)
            .Select(item => item.SessionFamilyId)
            .SingleOrDefaultAsync(cancellationToken);

        if (sessionFamilyId is Guid familyIdToLock)
        {
            await _db.Database.ExecuteSqlInterpolatedAsync(
                $"SELECT pg_advisory_xact_lock(hashtext({familyIdToLock.ToString()}))",
                cancellationToken);
        }

        var tokenSession = await _db.UserSessions
            .FromSqlInterpolated($"SELECT * FROM user_sessions WHERE \"RefreshTokenHash\" = {tokenHash} FOR UPDATE")
            .SingleOrDefaultAsync(cancellationToken);

        if (tokenSession is null)
        {
            await transaction.CommitAsync(cancellationToken);
            DeleteRefreshCookie(context);
            return null;
        }

        if (tokenSession.RevokedAtUtc is not null)
        {
            await RevokeSessionFamilyAsync(
                tokenSession,
                now,
                cancellationToken,
                "auth.refresh_reuse_revoked_family",
                tokenSession.UserId);
            await transaction.CommitAsync(cancellationToken);
            DeleteRefreshCookie(context);
            return null;
        }

        if (tokenSession.ExpiresAtUtc <= now)
        {
            tokenSession.RevokedAtUtc = now;
            await _db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            DeleteRefreshCookie(context);
            return null;
        }

        var user = await _db.Users.FindAsync(new object[] { tokenSession.UserId }, cancellationToken);
        if (user is null || !user.IsActive)
        {
            tokenSession.RevokedAtUtc = now;
            await _db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            DeleteRefreshCookie(context);
            return null;
        }

        tokenSession.RevokedAtUtc = now;
        tokenSession.LastUsedAtUtc = now;

        var familyId = tokenSession.SessionFamilyId ?? Guid.NewGuid();
        tokenSession.SessionFamilyId = familyId;

        var refreshToken = _hasher.CreateToken();
        var refreshExpiresAtUtc = now.AddDays(tokenSession.RememberMe
            ? _options.Value.RememberMeDays
            : _options.Value.RefreshTokenDays);

        var newSession = new UserSessionEntity
        {
            Id = Guid.NewGuid(),
            SessionFamilyId = familyId,
            UserId = tokenSession.UserId,
            RefreshTokenHash = _hasher.Hash(refreshToken),
            ExpiresAtUtc = refreshExpiresAtUtc,
            RememberMe = tokenSession.RememberMe,
            UserAgent = context.Request.Headers.UserAgent.ToString(),
            LastUsedAtUtc = now
        };

        var accessToken = CreateAccessToken(user, now, newSession.Id);

        _db.UserSessions.Add(newSession);
        _db.AuditEvents.Add(new AuditEventEntity
        {
            Id = Guid.NewGuid(),
            ActorUserId = tokenSession.UserId,
            Action = "auth.refresh",
            EntityType = "UserSession",
            EntityId = newSession.Id,
            MetadataJson = JsonSerializer.Serialize(new
            {
                familyId,
                rememberMe = tokenSession.RememberMe
            })
        });
        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        AppendRefreshCookie(context, refreshToken, refreshExpiresAtUtc);

        return new AuthTokens(
            accessToken.Token,
            accessToken.ExpiresAtUtc,
            refreshToken,
            refreshExpiresAtUtc,
            tokenSession.RememberMe);
    }

    /// <inheritdoc />
    public async Task RevokeCurrentSessionAsync(
        HttpContext context,
        CancellationToken cancellationToken = default)
    {
        var rawToken = context.Request.Cookies[_options.Value.CookieName];
        if (string.IsNullOrWhiteSpace(rawToken))
        {
            return;
        }

        var tokenHash = _hasher.Hash(rawToken);
        var session = await _db.UserSessions.SingleOrDefaultAsync(
            item => item.RefreshTokenHash == tokenHash && item.RevokedAtUtc == null,
            cancellationToken);

        if (session is not null)
        {
            await RevokeSessionFamilyAsync(
                session,
                DateTimeOffset.UtcNow,
                cancellationToken,
                "auth.logout",
                session.UserId);
        }

        DeleteRefreshCookie(context);
    }

    private async Task RevokeSessionFamilyAsync(
        UserSessionEntity session,
        DateTimeOffset now,
        CancellationToken cancellationToken,
        string? auditAction = null,
        Guid? actorUserId = null)
    {
        if (session.SessionFamilyId is Guid familyId)
        {
            await _db.UserSessions
                .Where(item => item.SessionFamilyId == familyId && item.RevokedAtUtc == null)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(item => item.RevokedAtUtc, now),
                    cancellationToken);
        }
        else
        {
            session.RevokedAtUtc = now;
        }

        if (auditAction is not null && actorUserId is Guid userId)
        {
            _db.AuditEvents.Add(new AuditEventEntity
            {
                Id = Guid.NewGuid(),
                ActorUserId = userId,
                Action = auditAction,
                EntityType = "UserSession",
                EntityId = session.Id,
                MetadataJson = JsonSerializer.Serialize(new
                {
                    familyId = session.SessionFamilyId,
                    rememberMe = session.RememberMe
                })
            });
        }

        await _db.SaveChangesAsync(cancellationToken);
    }

    private (string Token, DateTimeOffset ExpiresAtUtc) CreateAccessToken(
        UserEntity user,
        DateTimeOffset now,
        Guid sessionId)
    {
        var expiresAtUtc = now.AddMinutes(_options.Value.AccessTokenMinutes);
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new(SessionIdClaim, sessionId.ToString()),
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Name, user.DisplayName),
            new(ClaimTypes.Email, user.Email ?? string.Empty),
            new(ClaimTypes.Role, user.Role.ToString())
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.Value.Key));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _options.Value.Issuer,
            audience: _options.Value.Audience,
            claims: claims,
            notBefore: now.UtcDateTime,
            expires: expiresAtUtc.UtcDateTime,
            signingCredentials: credentials);

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAtUtc);
    }

    private void AppendRefreshCookie(
        HttpContext context,
        string refreshToken,
        DateTimeOffset expiresAtUtc)
    {
        var isLocal = IsLocalRequest(context);

        context.Response.Cookies.Append(_options.Value.CookieName, refreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = !isLocal,
            SameSite = isLocal ? SameSiteMode.Lax : SameSiteMode.None,
            Path = RefreshCookiePath,
            Expires = expiresAtUtc,
            IsEssential = true
        });
    }

    private void DeleteRefreshCookie(HttpContext context)
    {
        var isLocal = IsLocalRequest(context);

        context.Response.Cookies.Delete(_options.Value.CookieName, new CookieOptions
        {
            HttpOnly = true,
            Secure = !isLocal,
            SameSite = isLocal ? SameSiteMode.Lax : SameSiteMode.None,
            Path = RefreshCookiePath,
            IsEssential = true
        });
    }

    private static bool IsLocalRequest(HttpContext context) =>
        context.Request.Host.Host is "localhost" or "127.0.0.1" or "::1";
}
