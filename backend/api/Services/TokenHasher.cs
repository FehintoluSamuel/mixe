using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.WebUtilities;

namespace Mixe.Api.Services;

/// <summary>
/// Creates opaque tokens and stores only irreversible hashes of them.
/// </summary>
public interface ITokenHasher
{
    /// <summary>
    /// Creates a URL-safe random token.
    /// </summary>
    /// <returns>A 256-bit token encoded as a URL-safe string.</returns>
    string CreateToken();

    /// <summary>
    /// Hashes a raw token for storage or lookup.
    /// </summary>
    /// <param name="token">The raw token from a URL, cookie, or request body.</param>
    /// <returns>Lowercase SHA-256 hex digest.</returns>
    string Hash(string token);
}

/// <summary>
/// SHA-256 token hasher used for verification, reset, and refresh tokens.
/// </summary>
public sealed class TokenHasher : ITokenHasher
{
    /// <inheritdoc />
    public string CreateToken() => WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));

    /// <inheritdoc />
    public string Hash(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token))).ToLowerInvariant();
}
