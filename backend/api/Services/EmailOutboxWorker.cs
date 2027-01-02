using Microsoft.EntityFrameworkCore;
using Mixe.Api.Data;
using Mixe.Api.Models;

namespace Mixe.Api.Services;

/// <summary>
/// Background worker that drains the transactional email outbox.
/// </summary>
/// <remarks>
/// Emails are retried with exponential backoff and never block the request that queued
/// them. After five failed attempts an email moves to <see cref="EmailOutboxStatus.Failed"/>.
/// </remarks>
public sealed class EmailOutboxWorker : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<EmailOutboxWorker> _logger;
    private readonly TimeSpan _interval = TimeSpan.FromSeconds(5);

    /// <summary>
    /// Creates the outbox worker.
    /// </summary>
    public EmailOutboxWorker(
        IServiceScopeFactory scopeFactory,
        ILogger<EmailOutboxWorker> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    /// <summary>
    /// Polls the outbox until the host stops.
    /// </summary>
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(_interval);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessBatchAsync(stoppingToken);
                await timer.WaitForNextTickAsync(stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception exception)
            {
                _logger.LogError(exception, "Email outbox worker iteration failed.");
                await Task.Delay(_interval, stoppingToken);
            }
        }
    }

    private async Task ProcessBatchAsync(CancellationToken cancellationToken)
    {
        await using var scope = _scopeFactory.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<MixeDbContext>();
        var sender = scope.ServiceProvider.GetRequiredService<IAppEmailSender>();

        var now = DateTimeOffset.UtcNow;

        var pending = await db.EmailOutbox
            .Where(item => item.Status == EmailOutboxStatus.Pending && item.SendAfterUtc <= now)
            .OrderBy(item => item.SendAfterUtc)
            .Take(10)
            .ToListAsync(cancellationToken);

        foreach (var item in pending)
        {
            try
            {
                await sender.SendAsync(
                    item.Recipient,
                    item.Subject,
                    item.Body,
                    EmailTemplates.ToPlainText(item.Body),
                    cancellationToken);

                item.Status = EmailOutboxStatus.Sent;
                item.SentAtUtc = DateTimeOffset.UtcNow;
                item.LastError = null;
            }
            catch (Exception exception)
            {
                item.Attempts += 1;
                item.LastError = exception.Message;

                if (item.Attempts >= 5)
                {
                    item.Status = EmailOutboxStatus.Failed;
                }
                else
                {
                    item.SendAfterUtc = DateTimeOffset.UtcNow.AddMinutes(Math.Pow(2, item.Attempts));
                }

                _logger.LogWarning(
                    exception,
                    "Failed to send queued email {EmailOutboxId} to {Recipient}.",
                    item.Id,
                    item.Recipient);
            }
        }

        if (pending.Count > 0)
        {
            await db.SaveChangesAsync(cancellationToken);
        }
    }
}
