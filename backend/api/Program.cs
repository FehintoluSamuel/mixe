// Program.cs wires the ASP.NET Core host: configuration, Identity, JWT, Google OIDC,
// email delivery, controllers, health checks, and local development migrations.

using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Mixe.Api.Data;
using Mixe.Api.Models;
using Mixe.Api.Options;
using Mixe.Api.Services;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? "Host=localhost;Database=mixe;Username=mixe;Password=mixe";

var cvBaseUrl = builder.Configuration["CV_SERVICE_URL"]
    ?? builder.Configuration["CV_BASE_URL"]
    ?? "http://localhost:8001";

var cvTimeoutSeconds = builder.Configuration.GetValue("CV_TIMEOUT_SECONDS", 10);

var jwtKey = builder.Configuration["JWT_KEY"];
if (string.IsNullOrWhiteSpace(jwtKey))
{
    if (builder.Environment.IsDevelopment())
    {
        jwtKey = "dev-only-mixe-jwt-key-change-before-production-123456";
    }
    else
    {
        throw new InvalidOperationException("JWT_KEY must be configured outside Development.");
    }
}
else if (!builder.Environment.IsDevelopment() && jwtKey.Length < 32)
{
    throw new InvalidOperationException("JWT_KEY must be at least 32 characters outside Development.");
}
var otpSecret = builder.Configuration["EMAIL_OTP_SECRET"];
if (string.IsNullOrWhiteSpace(otpSecret))
{
    if (builder.Environment.IsDevelopment())
    {
        otpSecret = "dev-only-mixe-email-otp-secret-change-before-production-123456";
    }
    else
    {
        throw new InvalidOperationException("EMAIL_OTP_SECRET must be configured outside Development.");
    }
}
else if (!builder.Environment.IsDevelopment() && otpSecret.Length < 32)
{
    throw new InvalidOperationException("EMAIL_OTP_SECRET must be at least 32 characters outside Development.");
}

var jwtIssuer = builder.Configuration["JWT_ISSUER"] ?? "Mixe";
var jwtAudience = builder.Configuration["JWT_AUDIENCE"] ?? "Mixe.Web";
var accessTokenMinutes = builder.Configuration.GetValue("JWT_ACCESS_MINUTES", 15);
var refreshTokenDays = builder.Configuration.GetValue("REFRESH_TOKEN_DAYS", 1);
var rememberMeDays = builder.Configuration.GetValue("REMEMBER_ME_DAYS", 30);
var webBaseUrl = builder.Configuration["WEB_BASE_URL"] ?? "http://localhost:3000";
var webCorsOrigins = builder.Configuration["WEB_CORS_ORIGINS"]?.Split(
    ',',
    StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    ?? new[] { webBaseUrl };

var authRateLimit = builder.Configuration.GetValue("AUTH_RATE_LIMIT_PERMITS", 30);
var authRateWindowMinutes = builder.Configuration.GetValue("AUTH_RATE_LIMIT_WINDOW_MINUTES", 5);
var authSensitiveRateLimit = builder.Configuration.GetValue("AUTH_SENSITIVE_RATE_LIMIT_PERMITS", 10);
var authSensitiveRateWindowMinutes = builder.Configuration.GetValue("AUTH_SENSITIVE_RATE_LIMIT_WINDOW_MINUTES", 10);

var googleClientId = builder.Configuration["GOOGLE_CLIENT_ID"] ?? string.Empty;
var googleClientSecret = builder.Configuration["GOOGLE_CLIENT_SECRET"] ?? string.Empty;
var googleCallbackPath = builder.Configuration["GOOGLE_CALLBACK_PATH"]
    ?? "/api/v1/auth/google/callback";

builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddCors(options => options.AddPolicy("web", policy => policy
    .WithOrigins(webCorsOrigins)
    .AllowCredentials()
    .AllowAnyHeader()
    .AllowAnyMethod()));

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("auth", context =>
    {
        var partitionKey = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey,
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = authRateLimit,
                Window = TimeSpan.FromMinutes(authRateWindowMinutes),
                QueueLimit = 0,
                AutoReplenishment = true
            });
    });

    options.AddPolicy("auth-sensitive", context =>
    {
        var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var path = context.Request.Path.Value?.ToLowerInvariant() ?? "unknown";
        var partitionKey = $"{ip}:{path}";

        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey,
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = authSensitiveRateLimit,
                Window = TimeSpan.FromMinutes(authSensitiveRateWindowMinutes),
                QueueLimit = 0,
                AutoReplenishment = true
            });
    });
});

builder.Services.AddDbContext<MixeDbContext>(options => options.UseNpgsql(connectionString));

builder.Services
    .AddHealthChecks()
    .AddDbContextCheck<MixeDbContext>("database", tags: new[] { "ready" });
builder.Services.AddHostedService<EmailOutboxWorker>();

builder.Services.AddOptions<R2Options>().Configure(options =>
{
    options.AccountId = builder.Configuration["R2_ACCOUNT_ID"] ?? string.Empty;
    options.Bucket = builder.Configuration["R2_BUCKET"] ?? string.Empty;
    options.AccessKeyId = builder.Configuration["R2_ACCESS_KEY_ID"] ?? string.Empty;
    options.SecretAccessKey = builder.Configuration["R2_SECRET_ACCESS_KEY"] ?? string.Empty;
    options.PublicBaseUrl = builder.Configuration["R2_PUBLIC_BASE_URL"] ?? string.Empty;
    options.UploadUrlTtlSeconds = builder.Configuration.GetValue("R2_UPLOAD_URL_TTL_SECONDS", 300);
    options.ReadUrlTtlSeconds = builder.Configuration.GetValue("R2_READ_URL_TTL_SECONDS", 300);
});

builder.Services.AddOptions<CvOptions>().Configure(options =>
{
    options.BaseUrl = cvBaseUrl;
    options.TimeoutSeconds = cvTimeoutSeconds;
});

builder.Services.AddOptions<AuthSessionOptions>().Configure(options =>
{
    options.Key = jwtKey;
    options.Issuer = jwtIssuer;
    options.Audience = jwtAudience;
    options.AccessTokenMinutes = accessTokenMinutes;
    options.RefreshTokenDays = refreshTokenDays;
    options.RememberMeDays = rememberMeDays;
    options.WebBaseUrl = webBaseUrl;
    options.EmailVerificationTtlMinutes = builder.Configuration.GetValue("EMAIL_VERIFICATION_TTL_MINUTES", 1440);
    options.PasswordResetTtlMinutes = builder.Configuration.GetValue("PASSWORD_RESET_TTL_MINUTES", 120);
});

builder.Services.AddOptions<EmailOtpOptions>().Configure(options =>
{
    options.Secret = otpSecret;
    options.Length = builder.Configuration.GetValue("EMAIL_OTP_LENGTH", 6);
    options.TtlMinutes = builder.Configuration.GetValue("EMAIL_OTP_TTL_MINUTES", 10);
    options.MaxAttempts = builder.Configuration.GetValue("EMAIL_OTP_MAX_ATTEMPTS", 5);
    options.ResendCooldownSeconds = builder.Configuration.GetValue("EMAIL_OTP_RESEND_COOLDOWN_SECONDS", 60);
});

builder.Services.AddOptions<AuthAbuseOptions>().Configure(options =>
{
    options.AttemptLimit = builder.Configuration.GetValue("AUTH_ATTEMPT_LIMIT", 10);
    options.WindowMinutes = builder.Configuration.GetValue("AUTH_ATTEMPT_WINDOW_MINUTES", 10);
});

builder.Services.AddOptions<GoogleAuthOptions>().Configure(options =>
{
    options.ClientId = googleClientId;
    options.ClientSecret = googleClientSecret;
    options.CallbackPath = googleCallbackPath;
    options.FrontendCallbackUrl = builder.Configuration["GOOGLE_FRONTEND_CALLBACK_URL"]
        ?? $"{webBaseUrl}/auth/callback";
    options.ExchangeTtlMinutes = builder.Configuration.GetValue("GOOGLE_EXCHANGE_TTL_MINUTES", 5);
});

builder.Services.AddOptions<BrevoOptions>().Configure(options =>
{
    options.Host = builder.Configuration["BREVO_SMTP_HOST"] ?? "smtp-relay.brevo.com";
    options.Port = builder.Configuration.GetValue("BREVO_SMTP_PORT", 587);
    options.User = builder.Configuration["BREVO_SMTP_USER"] ?? string.Empty;
    options.Key = builder.Configuration["BREVO_SMTP_KEY"] ?? string.Empty;
    options.From = builder.Configuration["EMAIL_FROM"] ?? "no-reply@mail.mixe-ng.com";
    options.FromName = builder.Configuration["EMAIL_FROM_NAME"] ?? "Mixe";
    options.CheckCertificateRevocation = builder.Configuration.GetValue("BREVO_CHECK_CERT_REVOCATION", true);
});

builder.Services.AddHttpClient("cv", client =>
{
    client.BaseAddress = new Uri(cvBaseUrl);
    client.Timeout = TimeSpan.FromSeconds(cvTimeoutSeconds);
});

builder.Services
    .AddIdentity<UserEntity, IdentityRole<Guid>>(options =>
    {
        options.User.RequireUniqueEmail = true;
        options.Password.RequiredLength = 8;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequireUppercase = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireDigit = true;
        options.SignIn.RequireConfirmedEmail = false;
        options.Lockout.AllowedForNewUsers = true;
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    })
    .AddEntityFrameworkStores<MixeDbContext>()
    .AddDefaultTokenProviders();

var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));

var authBuilder = builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });

if (!string.IsNullOrWhiteSpace(googleClientId) && !string.IsNullOrWhiteSpace(googleClientSecret))
{
    authBuilder.AddGoogle(options =>
    {
        options.ClientId = googleClientId;
        options.ClientSecret = googleClientSecret;
        options.CallbackPath = googleCallbackPath;
        options.SignInScheme = IdentityConstants.ExternalScheme;
        options.SaveTokens = false;
        options.Scope.Add("profile");
        options.Scope.Add("email");
        options.ClaimActions.MapJsonKey("urn:google:picture", "picture", "url");
        options.CorrelationCookie.SameSite = SameSiteMode.Lax;
        options.CorrelationCookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        options.CorrelationCookie.HttpOnly = true;
    });
}

builder.Services.AddAuthorization();
builder.Services.AddScoped<ITokenHasher, TokenHasher>();
builder.Services.AddScoped<IOtpService, OtpService>();
builder.Services.AddSingleton<IAuthAttemptLimiter, AuthAttemptLimiter>();
builder.Services.AddScoped<IAuthSessionService, AuthSessionService>();
builder.Services.AddScoped<IEmailOutboxService, EmailOutboxService>();
builder.Services.AddScoped<IAppEmailSender, BrevoEmailSender>();

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<MixeDbContext>();
    db.Database.Migrate();
    app.MapOpenApi();
}

await IdentitySeeder.SeedAsync(app.Services);

app.UseForwardedHeaders();
app.UseHttpsRedirection();
app.UseCors("web");
app.UseRateLimiter();
app.UseAuthentication();
app.UseMiddleware<SessionValidationMiddleware>();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready")
});
app.MapGet("/", () => Results.Ok(new { name = "Mixe.Api", status = "ok" }));

app.Run();
