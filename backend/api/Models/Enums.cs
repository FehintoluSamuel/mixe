namespace Mixe.Api.Models;

/// <summary>
/// Application-level roles. Identity roles are also seeded with these names.
/// </summary>
public enum UserRole
{
    /// <summary>A normal customer or everyday dresser.</summary>
    Customer,

    /// <summary>A fashion designer who can create client-facing previews.</summary>
    Designer,

    /// <summary>An internal administrator.</summary>
    Admin
}

/// <summary>
/// Lifecycle of a signed upload before it is confirmed and processed.
/// </summary>
public enum UploadIntentStatus
{
    /// <summary>The URL was issued but the browser has not confirmed the upload.</summary>
    AwaitingUpload,

    /// <summary>The object exists in R2 and the item may be processed.</summary>
    Confirmed,

    /// <summary>The upload window expired and the object may be cleaned up.</summary>
    Expired,

    /// <summary>The upload was cancelled by the user or system.</summary>
    Cancelled
}

/// <summary>
/// Lifecycle of a wardrobe item from upload to readiness.
/// </summary>
public enum WardrobeItemStatus
{
    /// <summary>The item is waiting for its image upload.</summary>
    AwaitingUpload,

    /// <summary>The image is uploaded and CV analysis is running.</summary>
    Processing,

    /// <summary>The item has usable colors and can appear in outfits.</summary>
    Ready,

    /// <summary>Processing failed or validation rejected the image.</summary>
    Failed,

    /// <summary>The item is retained for history but hidden from active use.</summary>
    Archived
}

/// <summary>
/// Origin of a color value.
/// </summary>
public enum ColorSource
{
    /// <summary>The user selected the color manually.</summary>
    Manual,

    /// <summary>The Python CV service extracted the color.</summary>
    Cv,

    /// <summary>The user corrected or confirmed a CV-extracted color.</summary>
    UserOverride
}

/// <summary>
/// How an outfit recommendation was requested.
/// </summary>
public enum RecommendationSource
{
    /// <summary>The user supplied colors manually.</summary>
    ManualColor,

    /// <summary>The user uploaded a photo and the app extracted colors.</summary>
    Photo
}

/// <summary>
/// Processing state of a recommendation request.
/// </summary>
public enum RecommendationStatus
{
    /// <summary>The request has not been processed yet.</summary>
    Pending,

    /// <summary>The request produced a usable recommendation.</summary>
    Ready,

    /// <summary>The request failed after retries.</summary>
    Failed
}

/// <summary>
/// State machine for durable background jobs.
/// </summary>
public enum JobStatus
{
    /// <summary>The job is waiting to be claimed.</summary>
    Queued,

    /// <summary>A worker holds a lease on the job.</summary>
    Running,

    /// <summary>The job completed successfully.</summary>
    Succeeded,

    /// <summary>The job failed but may be retried.</summary>
    Failed,

    /// <summary>The job exhausted retries and needs intervention.</summary>
    Dead
}

/// <summary>
/// State of a generated outfit preview.
/// </summary>
public enum PreviewStatus
{
    /// <summary>The preview is waiting to be generated.</summary>
    Pending,

    /// <summary>The preview artifact exists in R2.</summary>
    Ready,

    /// <summary>Preview generation failed.</summary>
    Failed
}

/// <summary>
/// Permissions attached to a scoped share token.
/// </summary>
public enum SharePermission
{
    /// <summary>The recipient can view the outfit snapshot.</summary>
    View,

    /// <summary>The recipient can view and comment.</summary>
    Comment,

    /// <summary>The recipient can view, comment, approve, or reject.</summary>
    Approve
}

/// <summary>
/// Approval decision recorded by a client or collaborator.
/// </summary>
public enum ApprovalStatus
{
    /// <summary>No decision has been made yet.</summary>
    Pending,

    /// <summary>The recipient approved the outfit.</summary>
    Approved,

    /// <summary>The recipient rejected the outfit.</summary>
    Rejected
}

/// <summary>
/// Delivery state of an email queued through the outbox.
/// </summary>
public enum EmailOutboxStatus
{
    /// <summary>The worker has not sent the email yet.</summary>
    Pending,

    /// <summary>The email was accepted by Brevo.</summary>
    Sent,

    /// <summary>The email exhausted retries.</summary>
    Failed
}
