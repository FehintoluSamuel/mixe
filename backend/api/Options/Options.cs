namespace Mixe.Api.Options;

/// <summary>
/// Cloudflare R2 connection settings. Values come from environment variables.
/// </summary>
public sealed class R2Options
{
    /// <summary>Cloudflare account id used to build the S3-compatible endpoint.</summary>
    public string AccountId { get; set; } = string.Empty;

    /// <summary>R2 bucket name for private image objects.</summary>
    public string Bucket { get; set; } = string.Empty;

    /// <summary>R2 API token access key id.</summary>
    public string AccessKeyId { get; set; } = string.Empty;

    /// <summary>R2 API token secret access key.</summary>
    public string SecretAccessKey { get; set; } = string.Empty;

    /// <summary>Optional public CDN base URL for read-optimized assets.</summary>
    public string PublicBaseUrl { get; set; } = string.Empty;

    /// <summary>Lifetime of a signed browser upload URL.</summary>
    public int UploadUrlTtlSeconds { get; set; } = 300;

    /// <summary>Lifetime of a signed private read URL.</summary>
    public int ReadUrlTtlSeconds { get; set; } = 300;
}

/// <summary>
/// Settings for calling the internal Python CV service.
/// </summary>
public sealed class CvOptions
{
    /// <summary>Base URL of the CV service.</summary>
    public string BaseUrl { get; set; } = "http://localhost:8001";

    /// <summary>HTTP timeout in seconds.</summary>
    public int TimeoutSeconds { get; set; } = 10;

    /// <summary>Consecutive failures before the circuit breaker opens.</summary>
    public int CircuitBreakerFailures { get; set; } = 5;

    /// <summary>Seconds the circuit breaker stays open.</summary>
    public int CircuitBreakerBreakSeconds { get; set; } = 30;
}

/// <summary>
/// JWT and refresh-session settings.
/// </summary>
public sealed class AuthSessionOptions
{
    /// <summary>Symmetric signing key for access tokens.</summary>
    public string Key { get; set; } = "dev-only-mixe-jwt-key-change-before-production-123456";

    /// <summary>Issuer claim written into access tokens.</summary>
    public string Issuer { get; set; } = "Mixe";

    /// <summary>Audience claim written into access tokens.</summary>
    public string Audience { get; set; } = "Mixe.Web";

    /// <summary>Access token lifetime in minutes.</summary>
    public int AccessTokenMinutes { get; set; } = 15;

    /// <summary>Refresh token lifetime in days for normal sessions.</summary>
    public int RefreshTokenDays { get; set; } = 1;

    /// <summary>Refresh token lifetime in days when remember-me is selected.</summary>
    public int RememberMeDays { get; set; } = 30;

    /// <summary>Name of the HttpOnly refresh cookie.</summary>
    public string CookieName { get; set; } = "mixe_refresh_token";

    /// <summary>Frontend base URL used for reset and verification redirects.</summary>
    public string WebBaseUrl { get; set; } = "http://localhost:3000";

    /// <summary>Lifetime of an email verification token in minutes.</summary>
    public int EmailVerificationTtlMinutes { get; set; } = 1440;

    /// <summary>Lifetime of a password reset token in minutes.</summary>
    public int PasswordResetTtlMinutes { get; set; } = 120;
}

public sealed class EmailOtpOptions
{
    public string Secret { get; set; } = string.Empty;

    public int Length { get; set; } = 6;

    public int TtlMinutes { get; set; } = 10;

    public int MaxAttempts { get; set; } = 5;

    public int ResendCooldownSeconds { get; set; } = 60;
}

/// <summary>
/// Per-email limits for abuse-prone authentication endpoints.
/// </summary>
public sealed class AuthAbuseOptions
{
    /// <summary>Maximum attempts per email inside one window.</summary>
    public int AttemptLimit { get; set; } = 10;

    /// <summary>Length of one attempt window in minutes.</summary>
    public int WindowMinutes { get; set; } = 10;
}

/// <summary>
/// Google OAuth/OIDC settings.
/// </summary>
public sealed class GoogleAuthOptions
{
    /// <summary>Google OAuth client id.</summary>
    public string ClientId { get; set; } = string.Empty;

    /// <summary>Google OAuth client secret.</summary>
    public string ClientSecret { get; set; } = string.Empty;

    /// <summary>Callback path handled by the API.</summary>
    public string CallbackPath { get; set; } = "/api/v1/auth/google/callback";

    /// <summary>Frontend URL that receives the one-time code after Google login.</summary>
    public string FrontendCallbackUrl { get; set; } = "http://localhost:3000/auth/callback";

    /// <summary>Lifetime in minutes of the one-time Google exchange code.</summary>
    public int ExchangeTtlMinutes { get; set; } = 5;
}

/// <summary>
/// Brevo SMTP settings used by the email outbox worker.
/// </summary>
public sealed class BrevoOptions
{
    /// <summary>Brevo SMTP relay host.</summary>
    public string Host { get; set; } = "smtp-relay.brevo.com";

    /// <summary>Brevo SMTP port.</summary>
    public int Port { get; set; } = 587;

    /// <summary>Brevo SMTP login.</summary>
    public string User { get; set; } = string.Empty;

    /// <summary>Brevo SMTP key.</summary>
    public string Key { get; set; } = string.Empty;

    /// <summary>Verified sender address.</summary>
    public string From { get; set; } = "no-reply@mail.mixe-ng.com";

    /// <summary>Verified sender display name.</summary>
    public string FromName { get; set; } = "Mixe";

    /// <summary>Whether SMTP TLS certificate revocation should be checked.</summary>
    public bool CheckCertificateRevocation { get; set; } = true;
}
