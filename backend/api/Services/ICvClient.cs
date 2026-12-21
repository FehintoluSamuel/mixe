/// <summary>
/// Internal CV service contract. Calls are advisory and never block user-facing requests.
/// </summary>
namespace Mixe.Api.Services;

/// <summary>
/// A single color extracted from a garment image.
/// </summary>
/// <param name="Hex">Display hex value.</param>
/// <param name="Okl">OKLab lightness.</param>
/// <param name="Oka">OKLab green-red axis.</param>
/// <param name="Okb">OKLab blue-yellow axis.</param>
/// <param name="LabL">CIE LAB lightness.</param>
/// <param name="LabA">CIE LAB green-red axis.</param>
/// <param name="LabB">CIE LAB blue-yellow axis.</param>
/// <param name="Confidence">Confidence in the extracted color.</param>
public sealed record ExtractedColor(
    string Hex,
    double Okl,
    double Oka,
    double Okb,
    double LabL,
    double LabA,
    double LabB,
    double Confidence);

/// <summary>
/// Input for one idempotent color-extraction job.
/// </summary>
/// <param name="JobId">Durable job id.</param>
/// <param name="WardrobeItemId">Wardrobe item being analyzed.</param>
/// <param name="ImageKey">R2 object key.</param>
/// <param name="IdempotencyKey">Stable key preventing duplicate CV work.</param>
public sealed record ColorExtractionRequest(
    Guid JobId,
    Guid WardrobeItemId,
    string ImageKey,
    string IdempotencyKey);

/// <summary>
/// Output from the CV service, including lighting-quality signals.
/// </summary>
/// <param name="EngineVersion">Version of the CV model/service.</param>
/// <param name="Colors">Extracted garment colors.</param>
/// <param name="LightingConfidence">Confidence that lighting was acceptable.</param>
/// <param name="WhiteBalanceWarning">True when color cast likely skewed the reading.</param>
/// <param name="CutoutKey">Optional R2 key of a background-removed image.</param>
/// <param name="ErrorCode">Stable error code when processing failed.</param>
public sealed record ColorExtractionResult(
    string EngineVersion,
    IReadOnlyList<ExtractedColor> Colors,
    double LightingConfidence,
    bool WhiteBalanceWarning,
    string? CutoutKey,
    string? ErrorCode);

/// <summary>
/// Client used by Core workers to call the Python CV service.
/// </summary>
public interface ICvClient
{
    /// <summary>
    /// Extracts colors from one confirmed image.
    /// </summary>
    /// <param name="request">Idempotent extraction request.</param>
    /// <param name="cancellationToken">Worker cancellation token.</param>
    /// <returns>The CV service result.</returns>
    Task<ColorExtractionResult> ExtractColorsAsync(
        ColorExtractionRequest request,
        CancellationToken cancellationToken);
}
