/// <summary>
/// Job queue namespace. Jobs are durable rows in Postgres, not in-memory tasks.
/// </summary>
namespace Mixe.Api.Services;

/// <summary>
/// Enqueues durable work for background workers.
/// </summary>
public interface IJobService
{
    /// <summary>
    /// Queues CV color extraction for a confirmed wardrobe image.
    /// </summary>
    /// <param name="wardrobeItemId">Wardrobe item whose image should be analyzed.</param>
    /// <param name="cancellationToken">Request cancellation token.</param>
    /// <returns>The created job id.</returns>
    Task<Guid> EnqueueWardrobeColorExtractionAsync(
        Guid wardrobeItemId,
        CancellationToken cancellationToken);
}
