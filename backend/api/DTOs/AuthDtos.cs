using System.ComponentModel.DataAnnotations;

namespace Mixe.Api.DTOs;

/// <summary>
/// Registration payload for a new local Mixe account.
/// </summary>
/// <param name="Email">Unique login email.</param>
/// <param name="Password">Password that satisfies Identity policy.</param>
/// <param name="DisplayName">Name shown in the UI.</param>
public sealed record RegisterRequest(
    [param: EmailAddress, Required] string Email,
    [param: Required, MinLength(8)] string Password,
    [param: Required, MaxLength(200)] string DisplayName);

/// <summary>
/// Email verification payload for API clients.
/// </summary>
/// <param name="Email">Account email.</param>
/// <param name="Token">Raw token from the verification email.</param>
public sealed record VerifyEmailRequest(
    [param: EmailAddress, Required] string Email,
    [param: Required] string Token);

public sealed record VerifyEmailOtpRequest(
    [param: EmailAddress, Required] string Email,
    [param: Required, RegularExpression(@"^\d{6}$")] string Code);

/// <summary>
/// Request to send another verification email.
/// </summary>
/// <param name="Email">Account email.</param>
public sealed record ResendVerificationRequest([param: EmailAddress, Required] string Email);

/// <summary>
/// Forgot-password request. Always returns the same response to avoid account enumeration.
/// </summary>
/// <param name="Email">Account email.</param>
public sealed record ForgotPasswordRequest([param: EmailAddress, Required] string Email);

/// <summary>
/// Password reset payload.
/// </summary>
/// <param name="Email">Account email.</param>
/// <param name="Token">Raw token from the reset email.</param>
/// <param name="NewPassword">New password that satisfies Identity policy.</param>
public sealed record ResetPasswordRequest(
    [param: EmailAddress, Required] string Email,
    [param: Required] string Token,
    [param: Required, MinLength(8)] string NewPassword);

/// <summary>
/// Local email/password login payload.
/// </summary>
/// <param name="Email">Account email.</param>
/// <param name="Password">Account password.</param>
/// <param name="RememberMe">Extends refresh-cookie lifetime when true.</param>
public sealed record LoginRequest(
    [param: EmailAddress, Required] string Email,
    [param: Required] string Password,
    bool RememberMe);

/// <summary>
/// One-time Google callback code exchanged for access tokens.
/// </summary>
/// <param name="Code">Raw code from the frontend callback URL fragment.</param>
public sealed record GoogleExchangeRequest([param: Required] string Code);
