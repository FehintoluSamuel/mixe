using System.Net.Security;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;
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
        CancellationToken cancellationToken = default);
}

/// <summary>
/// Brevo SMTP implementation of <see cref="IAppEmailSender"/>.
/// </summary>
public sealed class BrevoEmailSender : IAppEmailSender
{
    private readonly IOptions<BrevoOptions> _options;
    private readonly ILogger<BrevoEmailSender> _logger;

    /// <summary>
    /// Creates the Brevo email sender.
    /// </summary>
    public BrevoEmailSender(IOptions<BrevoOptions> options, ILogger<BrevoEmailSender> logger)
    {
        _options = options;
        _logger = logger;
    }

    /// <inheritdoc />
    public async Task SendAsync(
        string recipient,
        string subject,
        string htmlBody,
        CancellationToken cancellationToken = default)
    {
        var options = _options.Value;

        if (string.IsNullOrWhiteSpace(options.User) || string.IsNullOrWhiteSpace(options.Key))
        {
            throw new InvalidOperationException(
                "Brevo SMTP credentials are not configured. Set BREVO_SMTP_USER and BREVO_SMTP_KEY.");
        }

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(options.FromName, options.From));
        message.To.Add(MailboxAddress.Parse(recipient));
        message.Subject = subject;

        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = htmlBody,
            TextBody = "Please view this message in an HTML-capable email client."
        };
        message.Body = bodyBuilder.ToMessageBody();

        using var client = new SmtpClient();
        client.CheckCertificateRevocation = options.CheckCertificateRevocation;
        client.ServerCertificateValidationCallback = (_, certificate, _, sslPolicyErrors) =>
        {
            if (sslPolicyErrors == SslPolicyErrors.None)
            {
                return true;
            }

            _logger.LogWarning(
                "SMTP TLS certificate validation issue for {Host}: {Errors}. Subject={Subject}",
                options.Host,
                sslPolicyErrors,
                certificate?.Subject);

            return false;
        };

        await client.ConnectAsync(options.Host, options.Port, SecureSocketOptions.StartTls, cancellationToken);
        await client.AuthenticateAsync(options.User, options.Key, cancellationToken);
        await client.SendAsync(new SmtpSendRequest(message), cancellationToken);
        await client.DisconnectAsync(true, cancellationToken);
    }
}
