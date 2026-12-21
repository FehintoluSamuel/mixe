using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Mixe.Api.Data;

namespace Mixe.Api.Services;

/// <summary>
/// Rejects JWT access tokens whose backing refresh session was revoked or expired.
/// </summary>
/// <remarks>
/// Access tokens are short-lived, but this middleware makes logout and password reset
/// invalidate them immediately instead of waiting for natural expiry.
/// </remarks>
public sealed class SessionValidationMiddleware
{
    private const string SessionIdClaim = "sid";

    private readonly RequestDelegate _next;

    /// <summary>
    /// Creates the middleware.
    /// </summary>
    /// <param name="next">Next middleware in the pipeline.</param>
    public SessionValidationMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    /// <summary>
    /// Validates the active session before authorization runs.
    /// </summary>
    /// <param name="context">Current HTTP context.</param>
    /// <param name="db">Database context used to check session state.</param>
    public async Task InvokeAsync(HttpContext context, MixeDbContext db)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var sessionIdValue = context.User.FindFirstValue(SessionIdClaim);
            var now = DateTimeOffset.UtcNow;

            var sessionIsActive = Guid.TryParse(sessionIdValue, out var sessionId)
                && await db.UserSessions.AnyAsync(
                    session => session.Id == sessionId
                        && session.RevokedAtUtc == null
                        && session.ExpiresAtUtc > now,
                    context.RequestAborted);

            if (!sessionIsActive)
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return;
            }
        }

        await _next(context);
    }
}
