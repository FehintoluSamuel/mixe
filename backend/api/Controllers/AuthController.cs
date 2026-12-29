using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Mixe.Api.Data;
using Mixe.Api.DTOs;
using Mixe.Api.Models;
using Mixe.Api.Options;
using Mixe.Api.Services;

namespace Mixe.Api.Controllers;

/// <summary>
/// Local and Google authentication endpoints.
/// </summary>
/// <remarks>
/// Access tokens are returned in JSON bodies. Refresh tokens are written only to
/// HttpOnly cookies, so JavaScript cannot read them.
/// </remarks>
[ApiController]
[Route("api/v1/auth")]
[EnableRateLimiting("auth")]
public sealed class AuthController : ControllerBase
{
    private readonly UserManager<UserEntity> _users;
    private readonly SignInManager<UserEntity> _signIn;
    private readonly MixeDbContext _db;
    private readonly ITokenHasher _hasher;
    private readonly IOtpService _otps;
    private readonly IEmailOutboxService _outbox;
    private readonly IAuthSessionService _sessions;
    private readonly IAuthAttemptLimiter _attempts;
    private readonly IOptions<AuthSessionOptions> _sessionOptions;
    private readonly IOptions<EmailOtpOptions> _otpOptions;
    private readonly IOptions<GoogleAuthOptions> _googleOptions;

    /// <summary>
    /// Creates the authentication controller.
    /// </summary>
    public AuthController(
        UserManager<UserEntity> users,
        SignInManager<UserEntity> signIn,
        MixeDbContext db,
        ITokenHasher hasher,
        IOtpService otps,
        IEmailOutboxService outbox,
        IAuthSessionService sessions,
        IAuthAttemptLimiter attempts,
        IOptions<AuthSessionOptions> sessionOptions,
        IOptions<EmailOtpOptions> otpOptions,
        IOptions<GoogleAuthOptions> googleOptions)
    {
        _users = users;
        _signIn = signIn;
        _db = db;
        _hasher = hasher;
        _otps = otps;
        _outbox = outbox;
        _sessions = sessions;
        _attempts = attempts;
        _sessionOptions = sessionOptions;
        _otpOptions = otpOptions;
        _googleOptions = googleOptions;
    }

    /// <summary>
    /// Creates a local account, seeds its role, and queues a verification email.
    /// </summary>
    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (!_attempts.TryAcquire("register", request.Email))
        {
            return RateLimited();
        }

        var displayName = request.ResolvedDisplayName();
        if (string.IsNullOrWhiteSpace(displayName))
        {
            return ValidationProblem(new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                ["DisplayName"] = new[] { "First name and last name, or displayName, is required." }
            })
            {
                Title = "Invalid registration details.",
                Detail = "First name and last name, or displayName, is required."
            });
        }

        var cancellationToken = HttpContext.RequestAborted;

        var user = new UserEntity
        {
            Id = Guid.NewGuid(),
            UserName = request.Email,
            Email = request.Email,
            DisplayName = displayName,
            Role = UserRole.Customer
        };

        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

        var result = await _users.CreateAsync(user, request.Password);
        if (!result.Succeeded)
        {
            return IdentityProblem(result);
        }

        await _users.AddToRoleAsync(user, user.Role.ToString());

        var now = DateTimeOffset.UtcNow;
        var rawToken = _hasher.CreateToken();
        var otp = _otps.CreateCode();
        var linkTtlMinutes = _sessionOptions.Value.EmailVerificationTtlMinutes;
        var otpTtlMinutes = _otpOptions.Value.TtlMinutes;

        _db.EmailVerificationTokens.Add(new EmailVerificationTokenEntity
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = _hasher.Hash(rawToken),
            ExpiresAtUtc = now.AddMinutes(linkTtlMinutes)
        });

        _db.EmailVerificationOtps.Add(new EmailVerificationOtpEntity
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            CodeHash = _otps.Hash(otp),
            ExpiresAtUtc = now.AddMinutes(otpTtlMinutes),
            LastSentAtUtc = now
        });

        await _outbox.EnqueueAsync(
            request.Email,
            "Verify your Mixe email",
            VerificationEmailBody(
                VerificationHandoff(request.Email, rawToken),
                otp,
                linkTtlMinutes,
                otpTtlMinutes),
            cancellationToken);

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return Accepted(new
        {
            message = "Account created. Check your email to verify your address.",
            user.Id
        });
    }

    /// <summary>
    /// Handles verification links opened directly from an email client.
    /// </summary>
    [HttpGet("verify-email")]
    [AllowAnonymous]
    public IActionResult VerifyEmailFromLink([FromQuery] string email, [FromQuery] string token) =>
        Redirect(VerificationHandoff(email, token));

    /// <summary>
    /// Verifies an email from an API client without redirecting.
    /// </summary>
    [HttpPost("verify-email")]
    [AllowAnonymous]
    public Task<IActionResult> VerifyEmail([FromBody] VerifyEmailRequest request) =>
        VerifyEmailCoreAsync(request.Email, request.Token, redirect: false);

    [HttpPost("verify-email-otp")]
    [AllowAnonymous]
    public Task<IActionResult> VerifyEmailOtp([FromBody] VerifyEmailOtpRequest request) =>
        VerifyEmailOtpCoreAsync(request.Email, request.Code);

    /// <summary>
    /// Sends a fresh verification token. Always returns 202 to avoid account enumeration.
    /// </summary>
    [HttpPost("resend-verification")]
    [AllowAnonymous]
    public async Task<IActionResult> ResendVerification([FromBody] ResendVerificationRequest request)
    {
        if (!_attempts.TryAcquire("resend-verification", request.Email))
        {
            return RateLimited();
        }

        var cancellationToken = HttpContext.RequestAborted;
        var user = await _users.FindByEmailAsync(request.Email);

        if (user is not null && !user.EmailConfirmed)
        {
            var now = DateTimeOffset.UtcNow;
            var cooldown = TimeSpan.FromSeconds(Math.Max(0, _otpOptions.Value.ResendCooldownSeconds));
            await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

            var lastSentAtUtc = await _db.EmailVerificationOtps
                .Where(item => item.UserId == user.Id)
                .OrderByDescending(item => item.LastSentAtUtc)
                .Select(item => item.LastSentAtUtc)
                .FirstOrDefaultAsync(cancellationToken);

            if (lastSentAtUtc > now - cooldown)
            {
                return AcceptedGeneric("If the account needs verification, an email has been sent.");
            }

            await _db.EmailVerificationOtps
                .Where(item => item.UserId == user.Id && item.UsedAtUtc == null)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(item => item.UsedAtUtc, now),
                    cancellationToken);

            await _db.EmailVerificationTokens
                .Where(item => item.UserId == user.Id && item.UsedAtUtc == null)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(item => item.UsedAtUtc, now),
                    cancellationToken);

            var rawToken = _hasher.CreateToken();
            var otp = _otps.CreateCode();
            var linkTtlMinutes = _sessionOptions.Value.EmailVerificationTtlMinutes;
            var otpTtlMinutes = _otpOptions.Value.TtlMinutes;

            _db.EmailVerificationTokens.Add(new EmailVerificationTokenEntity
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                TokenHash = _hasher.Hash(rawToken),
                ExpiresAtUtc = now.AddMinutes(linkTtlMinutes)
            });

            _db.EmailVerificationOtps.Add(new EmailVerificationOtpEntity
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                CodeHash = _otps.Hash(otp),
                ExpiresAtUtc = now.AddMinutes(otpTtlMinutes),
                LastSentAtUtc = now
            });

            await _outbox.EnqueueAsync(
                request.Email,
                "Verify your Mixe email",
                VerificationEmailBody(
                    VerificationHandoff(request.Email, rawToken),
                    otp,
                    linkTtlMinutes,
                    otpTtlMinutes),
                cancellationToken);

            await _db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
        }

        return AcceptedGeneric("If the account needs verification, an email has been sent.");
    }

    /// <summary>
    /// Queues a password reset email. Always returns 202 to avoid account enumeration.
    /// </summary>
    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [EnableRateLimiting("auth-sensitive")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
    {
        if (!_attempts.TryAcquire("forgot-password", request.Email))
        {
            return RateLimited();
        }

        var cancellationToken = HttpContext.RequestAborted;
        var user = await _users.FindByEmailAsync(request.Email);

        if (user is not null && user.EmailConfirmed)
        {
            var now = DateTimeOffset.UtcNow;
            await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

            await _db.PasswordResetTokens
                .Where(item => item.UserId == user.Id && item.UsedAtUtc == null)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(item => item.UsedAtUtc, now),
                    cancellationToken);

            var rawToken = _hasher.CreateToken();
            _db.PasswordResetTokens.Add(new PasswordResetTokenEntity
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                TokenHash = _hasher.Hash(rawToken),
                ExpiresAtUtc = now.AddMinutes(_sessionOptions.Value.PasswordResetTtlMinutes)
            });

            var resetUrl = $"{_sessionOptions.Value.WebBaseUrl}/change-password"
                + $"#email={Uri.EscapeDataString(request.Email)}"
                + $"&token={Uri.EscapeDataString(rawToken)}";

            await _outbox.EnqueueAsync(
                request.Email,
                "Reset your Mixe password",
                PasswordResetEmailBody(resetUrl, _sessionOptions.Value.PasswordResetTtlMinutes),
                cancellationToken);

            await _db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
        }

        return AcceptedGeneric("If the account exists, a reset email has been sent.");
    }

    /// <summary>
    /// Consumes a reset token, changes the password, and revokes all refresh sessions.
    /// </summary>
    [HttpPost("reset-password")]
    [AllowAnonymous]
    [EnableRateLimiting("auth-sensitive")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
    {
        if (!_attempts.TryAcquire("reset-password", request.Email))
        {
            return RateLimited();
        }

        var cancellationToken = HttpContext.RequestAborted;
        var user = await _users.FindByEmailAsync(request.Email);

        if (user is null)
        {
            return BadRequest(new { message = "Invalid or expired reset token." });
        }

        var tokenHash = _hasher.Hash(request.Token);
        var now = DateTimeOffset.UtcNow;

        var resetToken = await _db.PasswordResetTokens.SingleOrDefaultAsync(
            item => item.UserId == user.Id
                && item.TokenHash == tokenHash
                && item.UsedAtUtc == null
                && item.ExpiresAtUtc > now,
            cancellationToken);

        if (resetToken is null)
        {
            return BadRequest(new { message = "Invalid or expired reset token." });
        }

        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

        user.PasswordHash = _users.PasswordHasher.HashPassword(user, request.NewPassword);
        var updateResult = await _users.UpdateAsync(user);
        if (!updateResult.Succeeded)
        {
            return IdentityProblem(updateResult);
        }

        resetToken.UsedAtUtc = now;

        await _db.UserSessions
            .Where(session => session.UserId == user.Id && session.RevokedAtUtc == null)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(session => session.RevokedAtUtc, now),
                cancellationToken);

        _db.AuditEvents.Add(new AuditEventEntity
        {
            Id = Guid.NewGuid(),
            ActorUserId = user.Id,
            Action = "auth.password_reset",
            EntityType = "User",
            EntityId = user.Id
        });

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return Ok(new { message = "Password reset. Please log in again." });
    }

    /// <summary>
    /// Authenticates a local email/password user and starts a refresh session.
    /// </summary>
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("auth-sensitive")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (!_attempts.TryAcquire("login", request.Email))
        {
            return RateLimited();
        }

        var cancellationToken = HttpContext.RequestAborted;
        var user = await _users.FindByEmailAsync(request.Email);

        if (user is null || !user.IsActive)
        {
            return Unauthorized();
        }

        var passwordResult = await _signIn.CheckPasswordSignInAsync(
            user,
            request.Password,
            lockoutOnFailure: true);

        if (!passwordResult.Succeeded)
        {
            return Unauthorized();
        }

        if (!user.EmailConfirmed)
        {
            return Forbid();
        }

        _attempts.Reset("login", request.Email);

        var tokens = await _sessions.CreateSessionAsync(user, request.RememberMe, HttpContext, cancellationToken);

        _db.AuditEvents.Add(new AuditEventEntity
        {
            Id = Guid.NewGuid(),
            ActorUserId = user.Id,
            Action = "auth.login",
            EntityType = "User",
            EntityId = user.Id,
            MetadataJson = System.Text.Json.JsonSerializer.Serialize(new { rememberMe = request.RememberMe })
        });
        await _db.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            accessToken = tokens.AccessToken,
            accessTokenExpiresAtUtc = tokens.AccessTokenExpiresAtUtc,
            refreshTokenExpiresAtUtc = tokens.RefreshTokenExpiresAtUtc,
            rememberMe = tokens.RememberMe,
            user = new { user.Id, user.Email, user.DisplayName, user.AvatarUrl, role = user.Role.ToString() }
        });
    }

    /// <summary>
    /// Rotates the refresh cookie and returns a fresh access token.
    /// </summary>
    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<IActionResult> Refresh()
    {
        if (!HasCsrfHeader())
        {
            return Forbid();
        }

        var tokens = await _sessions.RotateSessionAsync(HttpContext, HttpContext.RequestAborted);
        if (tokens is null)
        {
            return Unauthorized();
        }

        return Ok(new
        {
            accessToken = tokens.AccessToken,
            accessTokenExpiresAtUtc = tokens.AccessTokenExpiresAtUtc,
            refreshTokenExpiresAtUtc = tokens.RefreshTokenExpiresAtUtc,
            rememberMe = tokens.RememberMe
        });
    }

    /// <summary>
    /// Revokes the current refresh session and clears the cookie.
    /// </summary>
    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout()
    {
        if (!HasCsrfHeader())
        {
            return Forbid();
        }

        await _sessions.RevokeCurrentSessionAsync(HttpContext, HttpContext.RequestAborted);
        await _signIn.SignOutAsync();
        Response.Cookies.Delete(_sessionOptions.Value.CookieName);

        return Ok(new { message = "Logged out." });
    }

    /// <summary>
    /// Returns the authenticated user's basic profile.
    /// </summary>
    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me(CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userId, out var id))
        {
            return Unauthorized();
        }

        var user = await _users.Users
            .Where(item => item.Id == id)
            .Select(item => new
            {
                item.Id,
                item.Email,
                item.DisplayName,
                item.AvatarUrl,
                Role = item.Role.ToString()
            })
            .SingleOrDefaultAsync(cancellationToken);

        return user is null ? Unauthorized() : Ok(user);
    }

    /// <summary>
    /// Starts the Google OIDC challenge.
    /// </summary>
    [HttpGet("google/login")]
    [AllowAnonymous]
    public IActionResult GoogleLogin()
    {
        var callbackUrl = Url.ActionLink(nameof(GoogleComplete), "Auth") ?? "/api/v1/auth/google/complete";
        var properties = _signIn.ConfigureExternalAuthenticationProperties(
            GoogleDefaults.AuthenticationScheme,
            callbackUrl);

        return Challenge(properties, GoogleDefaults.AuthenticationScheme);
    }

    /// <summary>
    /// Handles the Google middleware callback, then forwards to app completion.
    /// </summary>
    [HttpGet("google/callback")]
    [AllowAnonymous]
    public IResult GoogleCallback() => Results.Redirect("/api/v1/auth/google/complete");

    /// <summary>
    /// Completes Google OIDC, creates a local user when needed, and redirects with an access token.
    /// </summary>
    [HttpGet("google/complete")]
    [AllowAnonymous]
    public async Task<IActionResult> GoogleComplete()
    {
        var cancellationToken = HttpContext.RequestAborted;
        var info = await _signIn.GetExternalLoginInfoAsync();

        if (info is null)
        {
            return Redirect(GoogleErrorRedirect("Missing Google login information."));
        }

        var email = info.Principal.FindFirst(ClaimTypes.Email)?.Value;
        if (string.IsNullOrWhiteSpace(email))
        {
            return Redirect(GoogleErrorRedirect("Google did not provide an email address."));
        }

        var pictureUrl = info.Principal.FindFirst("urn:google:picture")?.Value;
        if (!Uri.TryCreate(pictureUrl, UriKind.Absolute, out var pictureUri) ||
            pictureUri.Scheme != Uri.UriSchemeHttps)
        {
            pictureUrl = null;
        }

        var signInResult = await _signIn.ExternalLoginSignInAsync(
            info.LoginProvider,
            info.ProviderKey,
            isPersistent: false,
            bypassTwoFactor: true);

        var user = await _users.FindByEmailAsync(email);

        if (!signInResult.Succeeded)
        {
            if (user is null)
            {
                var displayName = info.Principal.FindFirst(ClaimTypes.Name)?.Value ?? email.Split('@')[0];
                user = new UserEntity
                {
                    Id = Guid.NewGuid(),
                    Email = email,
                    UserName = email,
                    DisplayName = displayName,
                    AvatarUrl = pictureUrl,
                    EmailConfirmed = true,
                    Role = UserRole.Customer
                };

                var createResult = await _users.CreateAsync(user);
                if (!createResult.Succeeded)
                {
                    return Redirect(GoogleErrorRedirect("Could not create the local account."));
                }

                await _users.AddToRoleAsync(user, user.Role.ToString());
            }
            else if (!user.EmailConfirmed)
            {
                return Redirect(GoogleErrorRedirect("Verify your Mixe email before linking Google."));
            }

            var linkedLogin = await _users.FindByLoginAsync(info.LoginProvider, info.ProviderKey);
            if (linkedLogin is null)
            {
                var linkResult = await _users.AddLoginAsync(
                    user,
                    new UserLoginInfo(info.LoginProvider, info.ProviderKey, info.ProviderDisplayName));

                if (!linkResult.Succeeded)
                {
                    return Redirect(GoogleErrorRedirect("Could not link the Google account."));
                }
            }
        }

        if (user is null)
        {
            return Redirect(GoogleErrorRedirect("Could not resolve the local account."));
        }

        if (!user.IsActive)
        {
            return Redirect(GoogleErrorRedirect("This account is disabled."));
        }

        if (pictureUrl is not null && !string.Equals(user.AvatarUrl, pictureUrl, StringComparison.Ordinal))
        {
            user.AvatarUrl = pictureUrl;
            var updateResult = await _users.UpdateAsync(user);
            if (!updateResult.Succeeded)
            {
                return Redirect(GoogleErrorRedirect("Could not update the local account."));
            }
        }

        await HttpContext.SignOutAsync(IdentityConstants.ApplicationScheme);
        await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);

        var exchangeCode = _hasher.CreateToken();
        _db.OAuthExchangeTokens.Add(new OAuthExchangeTokenEntity
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = _hasher.Hash(exchangeCode),
            ExpiresAtUtc = DateTimeOffset.UtcNow.AddMinutes(_googleOptions.Value.ExchangeTtlMinutes)
        });
        await _db.SaveChangesAsync(cancellationToken);

        return Redirect($"{_googleOptions.Value.FrontendCallbackUrl}#code={Uri.EscapeDataString(exchangeCode)}");
    }

    /// <summary>
    /// Exchanges the one-time Google callback code for access tokens.
    /// </summary>
    [HttpPost("google/exchange")]
    [AllowAnonymous]
    public async Task<IActionResult> GoogleExchange([FromBody] GoogleExchangeRequest request)
    {
        var cancellationToken = HttpContext.RequestAborted;
        var tokenHash = _hasher.Hash(request.Code);
        var now = DateTimeOffset.UtcNow;

        var exchangeToken = await _db.OAuthExchangeTokens.SingleOrDefaultAsync(
            item => item.TokenHash == tokenHash
                && item.UsedAtUtc == null
                && item.ExpiresAtUtc > now,
            cancellationToken);

        if (exchangeToken is null)
        {
            return BadRequest(new { message = "Invalid or expired Google exchange code." });
        }

        var user = await _users.FindByIdAsync(exchangeToken.UserId.ToString());
        if (user is null || !user.IsActive)
        {
            return BadRequest(new { message = "Invalid or expired Google exchange code." });
        }

        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

        exchangeToken.UsedAtUtc = now;
        var tokens = await _sessions.CreateSessionAsync(user, rememberMe: false, HttpContext, cancellationToken);

        _db.AuditEvents.Add(new AuditEventEntity
        {
            Id = Guid.NewGuid(),
            ActorUserId = user.Id,
            Action = "auth.google_login",
            EntityType = "User",
            EntityId = user.Id
        });

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return Ok(new
        {
            accessToken = tokens.AccessToken,
            accessTokenExpiresAtUtc = tokens.AccessTokenExpiresAtUtc,
            refreshTokenExpiresAtUtc = tokens.RefreshTokenExpiresAtUtc,
            rememberMe = tokens.RememberMe,
            user = new { user.Id, user.Email, user.DisplayName, user.AvatarUrl, role = user.Role.ToString() }
        });
    }

    private async Task<IActionResult> VerifyEmailOtpCoreAsync(string email, string code)
    {
        if (!_attempts.TryAcquire("verify-email-otp", email))
        {
            return RateLimited();
        }

        var cancellationToken = HttpContext.RequestAborted;
        var user = await _users.FindByEmailAsync(email);
        if (user is null)
        {
            return InvalidOtp();
        }

        var now = DateTimeOffset.UtcNow;
        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

        var otp = await _db.EmailVerificationOtps
            .Where(item => item.UserId == user.Id
                && item.UsedAtUtc == null
                && item.ExpiresAtUtc > now)
            .OrderByDescending(item => item.CreatedAtUtc)
            .FirstOrDefaultAsync(cancellationToken);

        if (otp is null)
        {
            return InvalidOtp();
        }

        if (!_otps.Verify(code, otp.CodeHash))
        {
            otp.AttemptCount++;
            var exhausted = otp.AttemptCount >= Math.Max(1, _otpOptions.Value.MaxAttempts);
            if (exhausted)
            {
                otp.UsedAtUtc = now;
            }

            _db.AuditEvents.Add(new AuditEventEntity
            {
                Id = Guid.NewGuid(),
                ActorUserId = user.Id,
                Action = "auth.email_otp_failed",
                EntityType = "User",
                EntityId = user.Id,
                MetadataJson = System.Text.Json.JsonSerializer.Serialize(
                    new { reason = exhausted ? "attempts_exhausted" : "invalid_code" })
            });

            await _db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return InvalidOtp();
        }

        if (!user.EmailConfirmed)
        {
            user.EmailConfirmed = true;
            var updateResult = await _users.UpdateAsync(user);
            if (!updateResult.Succeeded)
            {
                return IdentityProblem(updateResult);
            }
        }

        await _db.EmailVerificationOtps
            .Where(item => item.UserId == user.Id && item.UsedAtUtc == null)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(item => item.UsedAtUtc, now),
                cancellationToken);

        await _db.EmailVerificationTokens
            .Where(item => item.UserId == user.Id && item.UsedAtUtc == null)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(item => item.UsedAtUtc, now),
                cancellationToken);

        _db.AuditEvents.Add(new AuditEventEntity
        {
            Id = Guid.NewGuid(),
            ActorUserId = user.Id,
            Action = "auth.email_otp_verified",
            EntityType = "User",
            EntityId = user.Id
        });

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        _attempts.Reset("verify-email-otp", email);

        return Ok(new { message = "Email verified." });
    }

    private async Task<IActionResult> VerifyEmailCoreAsync(
        string email,
        string token,
        bool redirect)
    {
        var cancellationToken = HttpContext.RequestAborted;
        var user = await _users.FindByEmailAsync(email);
        if (user is null)
        {
            return InvalidVerification(redirect);
        }

        var tokenHash = _hasher.Hash(token);
        var now = DateTimeOffset.UtcNow;

        var verificationToken = await _db.EmailVerificationTokens.SingleOrDefaultAsync(
            item => item.UserId == user.Id
                && item.TokenHash == tokenHash
                && item.UsedAtUtc == null
                && item.ExpiresAtUtc > now,
            cancellationToken);

        if (verificationToken is null)
        {
            return InvalidVerification(redirect);
        }

        await using var transaction = await _db.Database.BeginTransactionAsync(cancellationToken);

        if (!user.EmailConfirmed)
        {
            user.EmailConfirmed = true;
            var updateResult = await _users.UpdateAsync(user);
            if (!updateResult.Succeeded)
            {
                return IdentityProblem(updateResult);
            }
        }

        verificationToken.UsedAtUtc = now;

        await _db.EmailVerificationOtps
            .Where(item => item.UserId == user.Id && item.UsedAtUtc == null)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(item => item.UsedAtUtc, now),
                cancellationToken);

        _db.AuditEvents.Add(new AuditEventEntity
        {
            Id = Guid.NewGuid(),
            ActorUserId = user.Id,
            Action = "auth.email_verified",
            EntityType = "User",
            EntityId = user.Id
        });

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return redirect
            ? Redirect($"{_sessionOptions.Value.WebBaseUrl}/verify-email?status=verified&email={Uri.EscapeDataString(email)}")
            : Ok(new { message = "Email verified." });
    }

    private IActionResult IdentityProblem(IdentityResult result)
    {
        var errors = result.Errors
            .GroupBy(error => error.Code)
            .ToDictionary(
                group => group.Key,
                group => group.Select(error => error.Description).ToArray());

        return ValidationProblem(new ValidationProblemDetails(errors));
    }

    private IActionResult AcceptedGeneric(string message) => Accepted(new { message });

    private IActionResult RateLimited() => StatusCode(
        StatusCodes.Status429TooManyRequests,
        new { message = "Too many attempts. Try again later." });

    private IActionResult InvalidVerification(bool redirect) =>
        redirect
            ? Redirect($"{_sessionOptions.Value.WebBaseUrl}/verify-email?status=invalid")
            : BadRequest(new { message = "Invalid or expired verification token." });

    private IActionResult InvalidOtp() =>
        BadRequest(new { message = "Invalid or expired verification code." });

    private string VerificationHandoff(string email, string token) =>
        $"{_sessionOptions.Value.WebBaseUrl}/verify-email"
        + $"#email={Uri.EscapeDataString(email)}"
        + $"&token={Uri.EscapeDataString(token)}";

    private bool HasCsrfHeader() =>
        Request.Headers.TryGetValue("X-Requested-With", out var value)
        && string.Equals(value.ToString(), "XMLHttpRequest", StringComparison.OrdinalIgnoreCase);

    private string GoogleErrorRedirect(string message) =>
        $"{_googleOptions.Value.FrontendCallbackUrl}#error={Uri.EscapeDataString(message)}";

    private static string VerificationEmailBody(
        string verificationUrl,
        string otp,
        int ttlMinutes,
        int otpTtlMinutes) =>
        "<h2>Verify your Mixe email</h2>"
        + $"<p>Your verification code is <strong>{otp}</strong>.</p>"
        + $"<p>This code expires in {otpTtlMinutes} minutes.</p>"
        + "<p>You can also open this link to confirm your address:</p>"
        + $"<p><a href=\"{verificationUrl}\">Verify email</a></p>"
        + $"<p>This link expires in {ttlMinutes} minutes. If you did not create a Mixe account, ignore this message.</p>";

    private static string PasswordResetEmailBody(string resetUrl, int ttlMinutes) =>
        "<h2>Reset your Mixe password</h2>"
        + "<p>Open this link to choose a new password:</p>"
        + $"<p><a href=\"{resetUrl}\">Reset password</a></p>"
        + $"<p>This link expires in {ttlMinutes} minutes. If you did not request it, ignore this message.</p>";
}
