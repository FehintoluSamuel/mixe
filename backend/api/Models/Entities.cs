using Microsoft.AspNetCore.Identity;

namespace Mixe.Api.Models;

/// <summary>
/// Common audit fields for entities owned by application modules.
/// </summary>
public interface IAuditedEntity
{
    /// <summary>Primary key.</summary>
    Guid Id { get; set; }

    /// <summary>UTC time when the row was created.</summary>
    DateTimeOffset CreatedAtUtc { get; set; }

    /// <summary>UTC time when the row was last updated.</summary>
    DateTimeOffset UpdatedAtUtc { get; set; }
}

/// <summary>
/// Base class for entities that are not Identity framework entities.
/// </summary>
public abstract class Entity : IAuditedEntity
{
    /// <inheritdoc />
    public Guid Id { get; set; }

    /// <inheritdoc />
    public DateTimeOffset CreatedAtUtc { get; set; }

    /// <inheritdoc />
    public DateTimeOffset UpdatedAtUtc { get; set; }
}

/// <summary>
/// Application user. Inherits Identity's user model so local passwords,
/// external logins, email confirmation, and role membership are persisted.
/// </summary>
public sealed class UserEntity : IdentityUser<Guid>, IAuditedEntity
{
    /// <summary>Display name shown in the UI.</summary>
    [PersonalData]
    public string DisplayName { get; set; } = string.Empty;

    /// <summary>Profile image URL from an external identity provider, when available.</summary>
    [PersonalData]
    public string? AvatarUrl { get; set; }

    /// <summary>Application role mirrored as an Identity role claim.</summary>
    public UserRole Role { get; set; } = UserRole.Customer;

    /// <summary>Set false to disable login without deleting user data.</summary>
    public bool IsActive { get; set; } = true;

    /// <inheritdoc />
    public DateTimeOffset CreatedAtUtc { get; set; }

    /// <inheritdoc />
    public DateTimeOffset UpdatedAtUtc { get; set; }
}

/// <summary>
/// User-facing skin tone and undertone preferences used by matching rules.
/// </summary>
public sealed class SkinProfileEntity : Entity
{
    /// <summary>Owner user id.</summary>
    public Guid UserId { get; set; }

    /// <summary>Human-readable skin tone label.</summary>
    public string SkinToneLabel { get; set; } = string.Empty;

    /// <summary>Warm, cool, neutral, or olive undertone.</summary>
    public string Undertone { get; set; } = string.Empty;

    /// <summary>Optional seasonal color-analysis label.</summary>
    public string Season { get; set; } = string.Empty;

    /// <summary>Whether this profile is currently active.</summary>
    public bool IsActive { get; set; } = true;
}

/// <summary>
/// A signed-upload handshake row created before any image bytes reach R2.
/// </summary>
public sealed class UploadIntentEntity : Entity
{
    /// <summary>User who requested the upload.</summary>
    public Guid UserId { get; set; }

    /// <summary>Private R2 object key reserved for this upload.</summary>
    public string StorageKey { get; set; } = string.Empty;

    /// <summary>Declared content type from the browser.</summary>
    public string ContentType { get; set; } = string.Empty;

    /// <summary>Declared byte size from the browser.</summary>
    public long SizeBytes { get; set; }

    /// <summary>Current upload handshake state.</summary>
    public UploadIntentStatus Status { get; set; } = UploadIntentStatus.AwaitingUpload;

    /// <summary>Time after which the unconfirmed object may be deleted.</summary>
    public DateTimeOffset ExpiresAtUtc { get; set; }

    /// <summary>Time when Core confirmed the object in R2.</summary>
    public DateTimeOffset? ConfirmedAtUtc { get; set; }
}

/// <summary>
/// A garment image and its wardrobe metadata.
/// </summary>
public sealed class WardrobeItemEntity : Entity
{
    /// <summary>Owner user id.</summary>
    public Guid UserId { get; set; }

    /// <summary>Upload intent that produced this item.</summary>
    public Guid UploadIntentId { get; set; }

    /// <summary>Confirmed original image key in R2.</summary>
    public string ImageKey { get; set; } = string.Empty;

    /// <summary>Garment category such as top, bottom, dress, or accessory.</summary>
    public string Category { get; set; } = string.Empty;

    /// <summary>Occasion tags used by filtering and scoring.</summary>
    public List<string> OccasionTags { get; set; } = [];

    /// <summary>Fabric tags used by designer-facing workflows.</summary>
    public List<string> FabricTags { get; set; } = [];

    /// <summary>Processing state of the item.</summary>
    public WardrobeItemStatus Status { get; set; } = WardrobeItemStatus.AwaitingUpload;

    /// <summary>Validated content type.</summary>
    public string ContentType { get; set; } = string.Empty;

    /// <summary>Validated byte size.</summary>
    public long SizeBytes { get; set; }

    /// <summary>Decoded image width in pixels.</summary>
    public int Width { get; set; }

    /// <summary>Decoded image height in pixels.</summary>
    public int Height { get; set; }

    /// <summary>SHA-256 content hash used for integrity and dedupe.</summary>
    public string ContentHash { get; set; } = string.Empty;
}

/// <summary>
/// One extracted or manually supplied color for a wardrobe item.
/// </summary>
public sealed class ColorReadingEntity : Entity
{
    /// <summary>Wardrobe item this color belongs to.</summary>
    public Guid WardrobeItemId { get; set; }

    /// <summary>Whether the color came from CV, manual input, or user correction.</summary>
    public ColorSource Source { get; set; }

    /// <summary>Hex representation used for display.</summary>
    public string Hex { get; set; } = string.Empty;

    /// <summary>OKLab lightness.</summary>
    public double Okl { get; set; }

    /// <summary>OKLab green-red axis.</summary>
    public double Oka { get; set; }

    /// <summary>OKLab blue-yellow axis.</summary>
    public double Okb { get; set; }

    /// <summary>CIE LAB lightness.</summary>
    public double LabL { get; set; }

    /// <summary>CIE LAB green-red axis.</summary>
    public double LabA { get; set; }

    /// <summary>CIE LAB blue-yellow axis.</summary>
    public double LabB { get; set; }

    /// <summary>CV confidence in the extracted color.</summary>
    public double Confidence { get; set; }

    /// <summary>Confidence that lighting conditions were acceptable.</summary>
    public double LightingConfidence { get; set; }

    /// <summary>Warns that warm or cold lighting may have skewed the reading.</summary>
    public bool WhiteBalanceWarning { get; set; }

    /// <summary>True when a user explicitly confirmed or corrected the color.</summary>
    public bool UserOverride { get; set; }

    /// <summary>CV engine version that produced the reading.</summary>
    public string EngineVersion { get; set; } = string.Empty;
}

/// <summary>
/// A request for outfit recommendations from manual colors or a photo.
/// </summary>
public sealed class RecommendationRequestEntity : Entity
{
    /// <summary>Requesting user id.</summary>
    public Guid UserId { get; set; }

    /// <summary>Manual-color or photo-based request.</summary>
    public RecommendationSource Source { get; set; }

    /// <summary>Photo key in R2 when the request is photo-based.</summary>
    public string? PhotoStorageKey { get; set; }

    /// <summary>Target color supplied by the user, if any.</summary>
    public string? TargetColorHex { get; set; }

    /// <summary>Occasion constraint such as casual, work, or native wear.</summary>
    public string Occasion { get; set; } = string.Empty;

    /// <summary>Processing state of the request.</summary>
    public RecommendationStatus Status { get; set; } = RecommendationStatus.Pending;

    /// <summary>Version of the color/matching engine used.</summary>
    public string EngineVersion { get; set; } = string.Empty;
}

/// <summary>
/// A persisted recommendation result linked to a generated outfit.
/// </summary>
public sealed class RecommendationResultEntity : Entity
{
    /// <summary>Request that produced this result.</summary>
    public Guid RecommendationRequestId { get; set; }

    /// <summary>Outfit that represents the recommendation.</summary>
    public Guid OutfitId { get; set; }

    /// <summary>Serialized per-item scores.</summary>
    public string ScoresJson { get; set; } = string.Empty;

    /// <summary>Human-readable explanation of the match.</summary>
    public string Rationale { get; set; } = string.Empty;

    /// <summary>Version of the matching engine used.</summary>
    public string EngineVersion { get; set; } = string.Empty;
}

/// <summary>
/// A saved outfit composed from wardrobe items.
/// </summary>
public sealed class OutfitEntity : Entity
{
    /// <summary>Owner user id.</summary>
    public Guid UserId { get; set; }

    /// <summary>User-facing outfit name.</summary>
    public string Name { get; set; } = string.Empty;

    /// <summary>Occasion label.</summary>
    public string Occasion { get; set; } = string.Empty;

    /// <summary>Overall perceptual match score.</summary>
    public double ColorScore { get; set; }

    /// <summary>Explanation of why the colors work together.</summary>
    public string MatchRationale { get; set; } = string.Empty;

    /// <summary>Version of the matching engine used.</summary>
    public string EngineVersion { get; set; } = string.Empty;

    /// <summary>Whether the outfit came from manual colors or a photo.</summary>
    public RecommendationSource Source { get; set; }
}

/// <summary>
/// Join row between an outfit and a wardrobe item.
/// </summary>
public sealed class OutfitItemEntity : Entity
{
    /// <summary>Owning outfit id.</summary>
    public Guid OutfitId { get; set; }

    /// <summary>Wardrobe item used in the outfit.</summary>
    public Guid WardrobeItemId { get; set; }

    /// <summary>Garment role such as base layer, top, bottom, or accessory.</summary>
    public string Role { get; set; } = string.Empty;

    /// <summary>Layer order for preview compositing.</summary>
    public int Position { get; set; }
}

/// <summary>
/// Immutable snapshot of an outfit at approval time.
/// </summary>
public sealed class OutfitSnapshotEntity : Entity
{
    /// <summary>Outfit that was snapshotted.</summary>
    public Guid OutfitId { get; set; }

    /// <summary>Serialized item ids, colors, and scores.</summary>
    public string SnapshotJson { get; set; } = string.Empty;

    /// <summary>Version of the engine that produced the snapshot.</summary>
    public string EngineVersion { get; set; } = string.Empty;
}

/// <summary>
/// Generated preview artifact for an outfit.
/// </summary>
public sealed class PreviewEntity : Entity
{
    /// <summary>Owning outfit id.</summary>
    public Guid OutfitId { get; set; }

    /// <summary>Preview image key in R2.</summary>
    public string StorageKey { get; set; } = string.Empty;

    /// <summary>Generation state.</summary>
    public PreviewStatus Status { get; set; } = PreviewStatus.Pending;

    /// <summary>Version of the preview engine used.</summary>
    public string EngineVersion { get; set; } = string.Empty;
}

/// <summary>
/// Scoped, expiring token used by clients to view or approve one outfit.
/// </summary>
public sealed class ShareLinkEntity : Entity
{
    /// <summary>Outfit exposed by the link.</summary>
    public Guid OutfitId { get; set; }

    /// <summary>User who created the share link.</summary>
    public Guid CreatedByUserId { get; set; }

    /// <summary>SHA-256 hash of the raw token; the raw token is only in the URL.</summary>
    public string TokenHash { get; set; } = string.Empty;

    /// <summary>Permission granted to the recipient.</summary>
    public SharePermission Permission { get; set; } = SharePermission.View;

    /// <summary>Expiry time for the token.</summary>
    public DateTimeOffset ExpiresAtUtc { get; set; }

    /// <summary>Revocation time, if the creator revoked the link.</summary>
    public DateTimeOffset? RevokedAtUtc { get; set; }
}

/// <summary>
/// Append-only approval decision for a shared outfit.
/// </summary>
public sealed class ApprovalEventEntity : Entity
{
    /// <summary>Share link used for the decision.</summary>
    public Guid ShareLinkId { get; set; }

    /// <summary>Name supplied by the client approver.</summary>
    public string ActorName { get; set; } = string.Empty;

    /// <summary>Decision recorded by the client.</summary>
    public ApprovalStatus Status { get; set; } = ApprovalStatus.Pending;

    /// <summary>Optional comment from the client.</summary>
    public string? Comment { get; set; }
}

/// <summary>
/// Durable background job with lease fields for stale-lock recovery.
/// </summary>
public sealed class JobEntity : Entity
{
    /// <summary>Job type name.</summary>
    public string Type { get; set; } = string.Empty;

    /// <summary>Serialized job payload.</summary>
    public string PayloadJson { get; set; } = string.Empty;

    /// <summary>Current job state.</summary>
    public JobStatus Status { get; set; } = JobStatus.Queued;

    /// <summary>Number of processing attempts.</summary>
    public int Attempts { get; set; }

    /// <summary>Maximum attempts before the job moves to dead.</summary>
    public int MaxAttempts { get; set; } = 5;

    /// <summary>Earliest time a worker may claim the job.</summary>
    public DateTimeOffset RunAfterUtc { get; set; } = DateTimeOffset.UtcNow;

    /// <summary>Worker instance holding the lease.</summary>
    public string? LockedBy { get; set; }

    /// <summary>UTC time when the lease was acquired.</summary>
    public DateTimeOffset? LockedAtUtc { get; set; }

    /// <summary>UTC time when the lease expires and may be reclaimed.</summary>
    public DateTimeOffset? LeaseExpiresAtUtc { get; set; }

    /// <summary>UTC time when the job finished.</summary>
    public DateTimeOffset? CompletedAtUtc { get; set; }

    /// <summary>Stable error code from the last failed attempt.</summary>
    public string? LastErrorCode { get; set; }
}

/// <summary>
/// Email message queued for delivery through Brevo.
/// </summary>
public sealed class EmailOutboxEntity : Entity
{
    /// <summary>Recipient email address.</summary>
    public string Recipient { get; set; } = string.Empty;

    /// <summary>Email subject.</summary>
    public string Subject { get; set; } = string.Empty;

    /// <summary>HTML email body.</summary>
    public string Body { get; set; } = string.Empty;

    /// <summary>Delivery state.</summary>
    public EmailOutboxStatus Status { get; set; } = EmailOutboxStatus.Pending;

    /// <summary>Number of delivery attempts.</summary>
    public int Attempts { get; set; }

    /// <summary>Earliest time the worker may retry.</summary>
    public DateTimeOffset SendAfterUtc { get; set; } = DateTimeOffset.UtcNow;

    /// <summary>UTC time when Brevo accepted the message.</summary>
    public DateTimeOffset? SentAtUtc { get; set; }

    /// <summary>Last delivery error message.</summary>
    public string? LastError { get; set; }
}

/// <summary>
/// Audit log entry for important state changes.
/// </summary>
public sealed class AuditEventEntity : Entity
{
    /// <summary>Acting user, when authenticated.</summary>
    public Guid? ActorUserId { get; set; }

    /// <summary>Action name such as login, share.created, or approval.approved.</summary>
    public string Action { get; set; } = string.Empty;

    /// <summary>Entity type affected by the action.</summary>
    public string EntityType { get; set; } = string.Empty;

    /// <summary>Entity id affected by the action.</summary>
    public Guid? EntityId { get; set; }

    /// <summary>Serialized non-sensitive metadata.</summary>
    public string MetadataJson { get; set; } = string.Empty;
}

/// <summary>
/// Single-use email verification token. Only the hash is stored.
/// </summary>
public sealed class EmailVerificationTokenEntity : Entity
{
    /// <summary>User whose email should be verified.</summary>
    public Guid UserId { get; set; }

    /// <summary>SHA-256 hash of the raw token sent by email.</summary>
    public string TokenHash { get; set; } = string.Empty;

    /// <summary>UTC expiry time.</summary>
    public DateTimeOffset ExpiresAtUtc { get; set; }

    /// <summary>UTC time when the token was consumed.</summary>
    public DateTimeOffset? UsedAtUtc { get; set; }
}

public sealed class EmailVerificationOtpEntity : Entity
{
    public Guid UserId { get; set; }

    public string CodeHash { get; set; } = string.Empty;

    public DateTimeOffset ExpiresAtUtc { get; set; }

    public DateTimeOffset? UsedAtUtc { get; set; }

    public int AttemptCount { get; set; }

    public DateTimeOffset LastSentAtUtc { get; set; }
}

/// <summary>
/// Single-use password reset token. Only the hash is stored.
/// </summary>
public sealed class PasswordResetTokenEntity : Entity
{
    /// <summary>User whose password may be reset.</summary>
    public Guid UserId { get; set; }

    /// <summary>SHA-256 hash of the raw token sent by email.</summary>
    public string TokenHash { get; set; } = string.Empty;

    /// <summary>UTC expiry time.</summary>
    public DateTimeOffset ExpiresAtUtc { get; set; }

    /// <summary>UTC time when the token was consumed.</summary>
    public DateTimeOffset? UsedAtUtc { get; set; }
}

/// <summary>
/// Server-side refresh session backing the HttpOnly refresh cookie.
/// </summary>
public sealed class UserSessionEntity : Entity
{
    /// <summary>User who owns the session.</summary>
    public Guid UserId { get; set; }

    /// <summary>SHA-256 hash of the raw refresh token.</summary>
    public string RefreshTokenHash { get; set; } = string.Empty;

    /// <summary>UTC expiry time.</summary>
    public DateTimeOffset ExpiresAtUtc { get; set; }

    /// <summary>UTC time when the session was revoked.</summary>
    public DateTimeOffset? RevokedAtUtc { get; set; }

    /// <summary>True when the user selected the remember-me option.</summary>
    public bool RememberMe { get; set; }

    /// <summary>User agent recorded at session creation.</summary>
    public string? UserAgent { get; set; }

    /// <summary>UTC time when the session was last used to rotate tokens.</summary>
    public DateTimeOffset? LastUsedAtUtc { get; set; }

    /// <summary>Groups rotated tokens from one login into one revocable family.</summary>
    public Guid? SessionFamilyId { get; set; }
}

/// <summary>
/// Short-lived single-use code that hands a Google login to the frontend safely.
/// </summary>
public sealed class OAuthExchangeTokenEntity : Entity
{
    /// <summary>User the code belongs to.</summary>
    public Guid UserId { get; set; }

    /// <summary>SHA-256 hash of the raw exchange code.</summary>
    public string TokenHash { get; set; } = string.Empty;

    /// <summary>UTC expiry time.</summary>
    public DateTimeOffset ExpiresAtUtc { get; set; }

    /// <summary>UTC time when the code was consumed.</summary>
    public DateTimeOffset? UsedAtUtc { get; set; }
}
