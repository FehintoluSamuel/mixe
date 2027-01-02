using System.Net;
using System.Text.RegularExpressions;

namespace Mixe.Api.Services;

/// <summary>
/// Transactional authentication email templates supplied by the frontend design.
/// </summary>
public static class EmailTemplates
{
    private const string BlendModeStyle = """
        <style>
        u + .body .gmail-blend-screen { background:#000; mix-blend-mode:screen; }
        u + .body .gmail-blend-difference { background:#000; mix-blend-mode:difference; }
        </style>
        """;

    private const string VerificationTemplate = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="utf-8">
        <meta name="color-scheme" content="light only">
        <meta name="supported-color-schemes" content="light only">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Verify your email</title>
        {{BLEND_MODE_STYLE}}
        </head>
        <body class="body" style="margin:0;padding:0;background-color:#000000;background-image:linear-gradient(#000000,#000000);">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;background-image:linear-gradient(#000000,#000000);">
        <tr><td align="center" style="padding:129px 47px 417px;">
        <table role="presentation" width="509" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:509px;">
        <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:21px;">
        <tr><td><img src="{{ASSET_BASE_URL}}/verify-hero.png" alt="Verify your email" width="509" style="display:block;width:100%;max-width:509px;height:auto;border-radius:21px;border:0;"></td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="38" style="height:38px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;background-image:linear-gradient(#000000,#000000);border-radius:21px;">
        <tr><td align="center" valign="middle" height="146" style="height:146px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr><td align="center" style="width:285px;font-family:'Courier New',Courier,monospace;font-size:12px;line-height:18px;letter-spacing:3px;text-transform:uppercase;color:#FFFFFF;padding-bottom:26px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">Your verification code</div></div></td></tr>
        <tr><td align="center" style="width:285px;font-family:'Courier New',Courier,monospace;font-size:36px;line-height:36px;letter-spacing:24px;color:#FFFFFF;padding-left:24px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">{{OTP}}</div></div></td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="26" style="height:26px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td align="center" valign="middle" height="146" style="height:146px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:23px;color:#ADADAD;padding:0 30px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">This code expires in <strong style="font-weight:600;color:#FFFFFF;">{{OTP_TTL}} minutes</strong><br>If you did not create a Mixe account for this, please ignore</div></div></td></tr>
        </table>
        </td></tr></table>
        </td></tr></table>
        </body>
        </html>
        """;

    private const string PasswordResetTemplate = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="utf-8">
        <meta name="color-scheme" content="light only">
        <meta name="supported-color-schemes" content="light only">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Reset your password</title>
        {{BLEND_MODE_STYLE}}
        </head>
        <body class="body" style="margin:0;padding:0;background-color:#000000;background-image:linear-gradient(#000000,#000000);">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;background-image:linear-gradient(#000000,#000000);">
        <tr><td align="center" style="padding:129px 47px 417px;">
        <table role="presentation" width="509" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:509px;">
        <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:21px;">
        <tr><td><img src="{{ASSET_BASE_URL}}/reset-hero.png" alt="Reset your password" width="509" style="display:block;width:100%;max-width:509px;height:auto;border-radius:21px;border:0;"></td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="38" style="height:38px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;background-image:linear-gradient(#000000,#000000);border-radius:21px;">
        <tr><td align="center" valign="middle" height="146" style="height:146px;">
        <a href="{{RESET_URL}}" style="display:inline-block;border-radius:15px;"><img src="{{ASSET_BASE_URL}}/reset-button.png" alt="Reset password" width="257" height="72" style="display:block;width:257px;height:72px;border:0;border-radius:15px;"></a>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#ADADAD;padding:0 30px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">Button not showing? <a href="{{RESET_URL}}" style="color:#FFFFFF;text-decoration:underline;">Reset your password</a></div></div></td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="26" style="height:26px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td align="center" valign="middle" height="146" style="height:146px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:23px;color:#ADADAD;padding:0 30px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">This link expires in <strong style="font-weight:600;color:#FFFFFF;">{{RESET_TTL}} minutes</strong><br>If you did not request a password reset, please ignore</div></div></td></tr>
        </table>
        </td></tr></table>
        </td></tr></table>
        </body>
        </html>
        """;

    public static string Verification(string otp, int otpTtlMinutes, string assetBaseUrl) =>
        VerificationTemplate
            .Replace("{{BLEND_MODE_STYLE}}", BlendModeStyle)
            .Replace("{{ASSET_BASE_URL}}", WebUtility.HtmlEncode(assetBaseUrl.TrimEnd('/')))
            .Replace("{{OTP}}", WebUtility.HtmlEncode(otp))
            .Replace("{{OTP_TTL}}", WebUtility.HtmlEncode(otpTtlMinutes.ToString()));

    public static string PasswordReset(string resetUrl, int ttlMinutes, string assetBaseUrl) =>
        PasswordResetTemplate
            .Replace("{{BLEND_MODE_STYLE}}", BlendModeStyle)
            .Replace("{{ASSET_BASE_URL}}", WebUtility.HtmlEncode(assetBaseUrl.TrimEnd('/')))
            .Replace("{{RESET_URL}}", WebUtility.HtmlEncode(resetUrl))
            .Replace("{{RESET_TTL}}", WebUtility.HtmlEncode(ttlMinutes.ToString()));

    public static string ToPlainText(string htmlBody)
    {
        var withoutHidden = Regex.Replace(
            htmlBody,
            @"<(style|script|head)\b[^>]*>.*?</\1>",
            string.Empty,
            RegexOptions.IgnoreCase | RegexOptions.Singleline);

        var withLinks = Regex.Replace(
            withoutHidden,
            @"<a\b[^>]*href=""([^""]+)""[^>]*>(.*?)</a>",
            match =>
            {
                var label = WebUtility.HtmlDecode(Regex.Replace(match.Groups[2].Value, @"<[^>]+>", string.Empty)).Trim();
                var href = WebUtility.HtmlDecode(match.Groups[1].Value);
                return string.IsNullOrWhiteSpace(label) ? href : $"{label} ({href})";
            },
            RegexOptions.IgnoreCase | RegexOptions.Singleline);

        var withBreaks = Regex.Replace(
            withLinks,
            @"<\s*br\s*/?>|</(?:p|div|tr|td|table|h[1-6])>",
            "\n",
            RegexOptions.IgnoreCase);

        var text = WebUtility.HtmlDecode(Regex.Replace(withBreaks, @"<[^>]+>", string.Empty));
        var lines = text.Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select(line => Regex.Replace(line, @"[ \t]+", " ").Trim())
            .Where(line => line.Length > 0);

        return string.Join("\n", lines) + "\n";
    }
}
