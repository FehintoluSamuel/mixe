using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Mixe.Api.Models;

namespace Mixe.Api.Data;

/// <summary>
/// Postgres-backed EF Core context. It owns both application data and Identity data.
/// </summary>
/// <remarks>
/// Module ownership is enforced in C# architecture tests and read projections, not by
/// splitting this v1 database into many Postgres schemas.
/// </remarks>
public sealed class MixeDbContext : IdentityDbContext<UserEntity, IdentityRole<Guid>, Guid>
{
    /// <summary>
    /// Creates the context with configured Postgres options.
    /// </summary>
    /// <param name="options">DbContext options supplied by dependency injection.</param>
    public MixeDbContext(DbContextOptions<MixeDbContext> options) : base(options)
    {
    }

    /// <summary>Application users, including Identity password and external login data.</summary>
    public DbSet<UserEntity> ApplicationUsers => Set<UserEntity>();

    /// <summary>Skin tone profiles attached to users.</summary>
    public DbSet<SkinProfileEntity> SkinProfiles => Set<SkinProfileEntity>();

    /// <summary>Signed upload handshakes before R2 confirmation.</summary>
    public DbSet<UploadIntentEntity> UploadIntents => Set<UploadIntentEntity>();

    /// <summary>Wardrobe garment metadata.</summary>
    public DbSet<WardrobeItemEntity> WardrobeItems => Set<WardrobeItemEntity>();

    /// <summary>Extracted or manually entered colors.</summary>
    public DbSet<ColorReadingEntity> ColorReadings => Set<ColorReadingEntity>();

    /// <summary>Outfit recommendation requests.</summary>
    public DbSet<RecommendationRequestEntity> RecommendationRequests => Set<RecommendationRequestEntity>();

    /// <summary>Persisted recommendation results.</summary>
    public DbSet<RecommendationResultEntity> RecommendationResults => Set<RecommendationResultEntity>();

    /// <summary>Saved outfits.</summary>
    public DbSet<OutfitEntity> Outfits => Set<OutfitEntity>();

    /// <summary>Wardrobe items used inside outfits.</summary>
    public DbSet<OutfitItemEntity> OutfitItems => Set<OutfitItemEntity>();

    /// <summary>Immutable outfit snapshots for approval flows.</summary>
    public DbSet<OutfitSnapshotEntity> OutfitSnapshots => Set<OutfitSnapshotEntity>();

    /// <summary>Generated outfit previews.</summary>
    public DbSet<PreviewEntity> Previews => Set<PreviewEntity>();

    /// <summary>Scoped share links.</summary>
    public DbSet<ShareLinkEntity> ShareLinks => Set<ShareLinkEntity>();

    /// <summary>Append-only approval decisions.</summary>
    public DbSet<ApprovalEventEntity> ApprovalEvents => Set<ApprovalEventEntity>();

    /// <summary>Durable background jobs.</summary>
    public DbSet<JobEntity> Jobs => Set<JobEntity>();

    /// <summary>Queued transactional emails.</summary>
    public DbSet<EmailOutboxEntity> EmailOutbox => Set<EmailOutboxEntity>();

    /// <summary>Audit log entries.</summary>
    public DbSet<AuditEventEntity> AuditEvents => Set<AuditEventEntity>();

    /// <summary>Hashed email verification tokens.</summary>
    public DbSet<EmailVerificationTokenEntity> EmailVerificationTokens => Set<EmailVerificationTokenEntity>();

    public DbSet<EmailVerificationOtpEntity> EmailVerificationOtps => Set<EmailVerificationOtpEntity>();

    /// <summary>Hashed password reset tokens.</summary>
    public DbSet<PasswordResetTokenEntity> PasswordResetTokens => Set<PasswordResetTokenEntity>();

    /// <summary>Refresh-token-backed login sessions.</summary>
    public DbSet<UserSessionEntity> UserSessions => Set<UserSessionEntity>();

    /// <summary>One-time Google OAuth exchange codes.</summary>
    public DbSet<OAuthExchangeTokenEntity> OAuthExchangeTokens => Set<OAuthExchangeTokenEntity>();

    /// <summary>
    /// Configures table names, indexes, and Identity mappings.
    /// </summary>
    /// <param name="modelBuilder">EF Core model builder.</param>
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<UserEntity>(entity =>
        {
            entity.ToTable("users");
            entity.HasIndex(x => x.NormalizedEmail).IsUnique();
            entity.HasIndex(x => x.NormalizedUserName).IsUnique();
            entity.Property(x => x.Email).HasMaxLength(320);
            entity.Property(x => x.DisplayName).HasMaxLength(200);
            entity.Property(x => x.AvatarUrl).HasMaxLength(2048);
        });

        modelBuilder.Entity<IdentityRole<Guid>>().ToTable("roles");
        modelBuilder.Entity<IdentityUserRole<Guid>>().ToTable("user_roles");
        modelBuilder.Entity<IdentityUserClaim<Guid>>().ToTable("user_claims");
        modelBuilder.Entity<IdentityUserLogin<Guid>>().ToTable("user_logins");
        modelBuilder.Entity<IdentityUserToken<Guid>>().ToTable("user_tokens");

        modelBuilder.Entity<SkinProfileEntity>(entity =>
        {
            entity.ToTable("user_skin_profiles");
            entity.HasIndex(x => x.UserId).IsUnique();
        });

        modelBuilder.Entity<UploadIntentEntity>(entity =>
        {
            entity.ToTable("upload_intents");
            entity.HasIndex(x => new { x.UserId, x.Status, x.ExpiresAtUtc });
        });

        modelBuilder.Entity<WardrobeItemEntity>(entity =>
        {
            entity.ToTable("wardrobe_items");
            entity.HasIndex(x => x.UserId);
            entity.HasIndex(x => x.Status);
            entity.HasIndex(x => x.UploadIntentId).IsUnique();
            entity.Property(x => x.OccasionTags).HasColumnType("text[]");
            entity.Property(x => x.FabricTags).HasColumnType("text[]");
        });

        modelBuilder.Entity<ColorReadingEntity>(entity =>
        {
            entity.ToTable("color_readings");
            entity.HasIndex(x => x.WardrobeItemId);
            entity.HasIndex(x => x.EngineVersion);
        });

        modelBuilder.Entity<RecommendationRequestEntity>(entity =>
        {
            entity.ToTable("recommendation_requests");
            entity.HasIndex(x => new { x.UserId, x.Status });
        });

        modelBuilder.Entity<RecommendationResultEntity>(entity =>
        {
            entity.ToTable("recommendation_results");
            entity.HasIndex(x => x.RecommendationRequestId);
            entity.HasIndex(x => x.OutfitId);
        });

        modelBuilder.Entity<OutfitEntity>(entity =>
        {
            entity.ToTable("outfits");
            entity.HasIndex(x => x.UserId);
            entity.HasIndex(x => x.EngineVersion);
        });

        modelBuilder.Entity<OutfitItemEntity>(entity =>
        {
            entity.ToTable("outfit_items");
            entity.HasIndex(x => x.OutfitId);
            entity.HasIndex(x => x.WardrobeItemId);
        });

        modelBuilder.Entity<OutfitSnapshotEntity>(entity =>
        {
            entity.ToTable("outfit_snapshots");
            entity.HasIndex(x => x.OutfitId);
        });

        modelBuilder.Entity<PreviewEntity>(entity =>
        {
            entity.ToTable("previews");
            entity.HasIndex(x => x.OutfitId);
        });

        modelBuilder.Entity<ShareLinkEntity>(entity =>
        {
            entity.ToTable("share_links");
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.HasIndex(x => x.OutfitId);
        });

        modelBuilder.Entity<ApprovalEventEntity>(entity =>
        {
            entity.ToTable("approval_events");
            entity.HasIndex(x => x.ShareLinkId);
        });

        modelBuilder.Entity<JobEntity>(entity =>
        {
            entity.ToTable("jobs");
            entity.HasIndex(x => new { x.Status, x.RunAfterUtc, x.LeaseExpiresAtUtc });
            entity.HasIndex(x => x.Type);
        });

        modelBuilder.Entity<EmailOutboxEntity>(entity =>
        {
            entity.ToTable("email_outbox");
            entity.HasIndex(x => new { x.Status, x.SendAfterUtc });
        });

        modelBuilder.Entity<AuditEventEntity>(entity =>
        {
            entity.ToTable("audit_events");
            entity.HasIndex(x => new { x.EntityType, x.EntityId });
        });

        modelBuilder.Entity<EmailVerificationTokenEntity>(entity =>
        {
            entity.ToTable("email_verification_tokens");
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.HasIndex(x => x.UserId);
        });

        modelBuilder.Entity<EmailVerificationOtpEntity>(entity =>
        {
            entity.ToTable("email_verification_otps");
            entity.HasIndex(x => x.CodeHash);
            entity.HasIndex(x => x.UserId);
        });

        modelBuilder.Entity<PasswordResetTokenEntity>(entity =>
        {
            entity.ToTable("password_reset_tokens");
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.HasIndex(x => x.UserId);
        });

        modelBuilder.Entity<UserSessionEntity>(entity =>
        {
            entity.ToTable("user_sessions");
            entity.HasIndex(x => x.RefreshTokenHash).IsUnique();
            entity.HasIndex(x => x.UserId);
            entity.HasIndex(x => x.SessionFamilyId);
        });

        modelBuilder.Entity<OAuthExchangeTokenEntity>(entity =>
        {
            entity.ToTable("oauth_exchange_tokens");
            entity.HasIndex(x => x.TokenHash).IsUnique();
            entity.HasIndex(x => x.UserId);
        });
    }

    /// <summary>
    /// Applies UTC audit timestamps before persisting changes.
    /// </summary>
    /// <param name="cancellationToken">Request cancellation token.</param>
    /// <returns>The number of rows written.</returns>
    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTimeOffset.UtcNow;

        foreach (var entry in ChangeTracker.Entries<IAuditedEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAtUtc = now;
                entry.Entity.UpdatedAtUtc = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAtUtc = now;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
