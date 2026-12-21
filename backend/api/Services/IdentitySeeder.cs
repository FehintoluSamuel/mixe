using Microsoft.AspNetCore.Identity;
using Mixe.Api.Models;

namespace Mixe.Api.Services;

/// <summary>
/// Seeds Identity roles used by application authorization policies.
/// </summary>
public static class IdentitySeeder
{
    /// <summary>
    /// Creates any missing roles. This is safe to run on every startup.
    /// </summary>
    /// <param name="services">Application service provider.</param>
    /// <param name="cancellationToken">Startup cancellation token.</param>
    public static async Task SeedAsync(
        IServiceProvider services,
        CancellationToken cancellationToken = default)
    {
        using var scope = services.CreateScope();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();

        foreach (var roleName in Enum.GetNames<UserRole>())
        {
            cancellationToken.ThrowIfCancellationRequested();

            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new IdentityRole<Guid>
                {
                    Id = Guid.NewGuid(),
                    Name = roleName,
                    NormalizedName = roleName.ToUpperInvariant()
                });
            }
        }
    }
}
