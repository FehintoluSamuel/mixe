using System.Text.Json;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Mixe.Api.Options;

namespace Mixe.Api.Services;

/// <summary>
/// Sends a message through an external transactional email provider.
/// </summary>
public interface IAppEmailSender
{
    /// <summary>
    /// Sends one HTML email.
    /// </summary>
    Task SendAsync(
        string recipient,
        string subject,
        string htmlBody,
        string? textBody = null,
        CancellationToken cancellationToken = default);
}

/// <summary>
/// Brevo HTTP API implementation of <see cref="IAppEmailSender"/>.
/// </summary>
public sealed class BrevoEmailSender : IAppEmailSender
{
    private readonly HttpClient _http;
    private readonly IOptions<BrevoOptions> _options;
    private readonly ILogger<BrevoEmailSender> _logger;

    /// <summary>
    /// Creates the Brevo email sender.
    /// </summary>
    public BrevoEmailSender(
        HttpClient http,
        IOptions<BrevoOptions> options,
        ILogger<BrevoEmailSender> logger)
    {
        _http = http;
        _options = options;
        _logger = logger;
    }

    /// <inheritdoc />
    public async Task SendAsync(
        string recipient,
        string subject,
        string htmlBody,
        string? textBody = null,
        CancellationToken cancellationToken = default)
    {
        var options = _options.Value;

        if (string.IsNullOrWhiteSpace(options.ApiKey))
        {
            throw new InvalidOperationException(
                "Brevo API key is not configured. Set BREVO_API_KEY.");
        }

        var payload = new
        {
            sender = new { name = options.FromName, email = options.From },
            to = new[] { new { email = recipient } },
            subject,
            htmlContent = htmlBody,
            textContent = string.IsNullOrWhiteSpace(textBody) ? null : textBody
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, options.ApiUrl)
        {
            Content = JsonContent.Create(payload)
        };
        request.Headers.Add("api-key", options.ApiKey);

        using var response = await _http.SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync(cancellationToken);
            _logger.LogWarning(
                "Brevo API returned {StatusCode} sending to {Recipient}: {Error}",
                (int)response.StatusCode,
                recipient,
                error);
            throw new HttpRequestException(
                $"Brevo API returned {(int)response.StatusCode}: {error}",
                null,
                response.StatusCode);
        }
    }
}
