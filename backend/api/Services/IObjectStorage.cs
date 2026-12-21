/// <summary>
/// Object storage namespace. R2 is the only production implementation.
/// </summary>
namespace Mixe.Api.Services;

/// <summary>
/// Browser-ready signed upload instruction.
/// </summary>
/// <param name="Url">Pre-signed destination URL.</param>
/// <param name="Method">HTTP method the browser must use.</param>
/// <param name="Headers">Headers the browser must send with the upload.</param>
/// <param name="ExpiresAtUtc">UTC expiry of the signed URL.</param>
public sealed record SignedUpload(
    string Url,
    string Method,
    IReadOnlyDictionary<string, string> Headers,
    DateTimeOffset ExpiresAtUtc);

/// <summary>
/// Metadata returned from a private object without downloading its bytes.
/// </summary>
/// <param name="Key">Object key.</param>
/// <param name="SizeBytes">Object size in bytes.</param>
/// <param name="ContentType">Content type recorded in object storage.</param>
/// <param name="ContentHash">Optional content hash supplied by the client.</param>
public sealed record ObjectMetadata(
    string Key,
    long SizeBytes,
    string ContentType,
    string? ContentHash);

/// <summary>
/// Abstraction over Cloudflare R2 for signed uploads, reads, and object lifecycle tasks.
/// </summary>
public interface IObjectStorage
{
    /// <summary>Creates a signed browser upload for a private object key.</summary>
    Task<SignedUpload> CreateSignedUploadAsync(
        string key,
        string contentType,
        TimeSpan ttl,
        CancellationToken cancellationToken);

    /// <summary>Reads object metadata without downloading the object.</summary>
    Task<ObjectMetadata?> HeadAsync(
        string key,
        CancellationToken cancellationToken);

    /// <summary>Creates a short-lived signed URL for private reads.</summary>
    Task<string> CreateSignedReadUrlAsync(
        string key,
        TimeSpan ttl,
        CancellationToken cancellationToken);

    /// <summary>Copies a confirmed upload into its canonical key.</summary>
    Task CopyAsync(
        string sourceKey,
        string destinationKey,
        CancellationToken cancellationToken);

    /// <summary>Deletes an object that was never confirmed or is no longer needed.</summary>
    Task DeleteAsync(
        string key,
        CancellationToken cancellationToken);
}
