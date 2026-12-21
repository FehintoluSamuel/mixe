using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using Mixe.Api.Options;

namespace Mixe.Api.Services;

public interface IOtpService
{
    string CreateCode();

    string Hash(string code);

    bool Verify(string code, string storedHash);
}

public sealed class OtpService : IOtpService
{
    private readonly IOptions<EmailOtpOptions> _options;

    public OtpService(IOptions<EmailOtpOptions> options)
    {
        _options = options;
    }

    public string CreateCode()
    {
        var length = Math.Clamp(_options.Value.Length, 4, 9);
        var max = 1;
        for (var index = 0; index < length; index++)
        {
            max *= 10;
        }

        return RandomNumberGenerator.GetInt32(0, max).ToString($"D{length}");
    }

    public string Hash(string code) =>
        Convert.ToHexString(HMACSHA256.HashData(
            Encoding.UTF8.GetBytes(_options.Value.Secret),
            Encoding.UTF8.GetBytes(code))).ToLowerInvariant();

    public bool Verify(string code, string storedHash) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(Hash(code)),
            Encoding.UTF8.GetBytes(storedHash));
}
