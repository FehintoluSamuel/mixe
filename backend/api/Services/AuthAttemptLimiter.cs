using System.Collections.Concurrent;
using System.Threading;
using Microsoft.Extensions.Options;
using Mixe.Api.Options;

namespace Mixe.Api.Services;

/// <summary>
/// Limits repeated authentication attempts for one email address.
/// </summary>
public interface IAuthAttemptLimiter
{
    /// <summary>
    /// Records one attempt and reports whether it is inside the current window.
    /// </summary>
    bool TryAcquire(string scope, string email);

    /// <summary>
    /// Clears the attempt history after a successful authentication.
    /// </summary>
    void Reset(string scope, string email);
}

/// <summary>
/// In-memory fixed-window implementation of <see cref="IAuthAttemptLimiter"/>.
/// </summary>
public sealed class AuthAttemptLimiter : IAuthAttemptLimiter
{
    private readonly ConcurrentDictionary<string, AttemptWindow> _windows = new();
    private readonly IOptions<AuthAbuseOptions> _options;
    private int _cleanupCounter;

    /// <summary>
    /// Creates the limiter.
    /// </summary>
    public AuthAttemptLimiter(IOptions<AuthAbuseOptions> options)
    {
        _options = options;
    }

    /// <inheritdoc />
    public bool TryAcquire(string scope, string email)
    {
        var now = DateTimeOffset.UtcNow;
        var windowLength = TimeSpan.FromMinutes(Math.Max(1, _options.Value.WindowMinutes));
        var attemptLimit = Math.Max(1, _options.Value.AttemptLimit);
        var key = BuildKey(scope, email);

        if (Interlocked.Increment(ref _cleanupCounter) % 1000 == 0)
        {
            Prune(now, windowLength);
        }

        var window = _windows.GetOrAdd(key, _ => new AttemptWindow(now));
        lock (window)
        {
            if (now - window.StartedAtUtc >= windowLength)
            {
                window.StartedAtUtc = now;
                window.Count = 0;
            }

            if (window.Count >= attemptLimit)
            {
                return false;
            }

            window.Count++;
            return true;
        }
    }

    /// <inheritdoc />
    public void Reset(string scope, string email) =>
        _windows.TryRemove(BuildKey(scope, email), out _);

    private void Prune(DateTimeOffset now, TimeSpan windowLength)
    {
        foreach (var pair in _windows)
        {
            if (now - pair.Value.StartedAtUtc >= windowLength)
            {
                _windows.TryRemove(pair.Key, out _);
            }
        }
    }

    private static string BuildKey(string scope, string email) =>
        $"{scope}:{email.Trim().ToLowerInvariant()}";

    private sealed class AttemptWindow
    {
        public AttemptWindow(DateTimeOffset startedAtUtc)
        {
            StartedAtUtc = startedAtUtc;
        }

        public DateTimeOffset StartedAtUtc { get; set; }

        public int Count { get; set; }
    }
}
