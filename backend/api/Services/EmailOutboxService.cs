using Mixe.Api.Data;
using Mixe.Api.Models;

namespace Mixe.Api.Services;

/// <summary>
/// Queues transactional email as part of the same database transaction as the action
/// that caused it.
/// </summary>
public interface IEmailOutboxService
{
    /// <summary>
    /// Adds an email to the outbox for background delivery.
    /// </summary>
    /// <param name="recipient">Destination email address.</param>
    /// <param name="subject">Email subject.</param>
    /// <param name="body">HTML email body.</param>
    /// <param name="cancellationToken">Request cancellation token.</param>
    /// <returns>The queued outbox row id.</returns>
    Task<Guid> EnqueueAsync(
        string recipient,
        string subject,
        string body,
        CancellationToken cancellationToken = default);
}

/// <summary>
/// Persists email jobs in Postgres so an email is never lost if Brevo is temporarily down.
/// </summary>
public sealed class EmailOutboxService : IEmailOutboxService
{
    private readonly MixeDbContext _db;

    /// <summary>
    /// Creates the outbox service.
    /// </summary>
    public EmailOutboxService(MixeDbContext db)
    {
        _db = db;
    }

    /// <inheritdoc />
    public async Task<Guid> EnqueueAsync(
        string recipient,
        string subject,
        string body,
        CancellationToken cancellationToken = default)
    {
        var id = Guid.NewGuid();

        _db.EmailOutbox.Add(new EmailOutboxEntity
        {
            Id = id,
            Recipient = recipient,
            Subject = subject,
            Body = body
        });

        await _db.SaveChangesAsync(cancellationToken);
        return id;
    }
}
