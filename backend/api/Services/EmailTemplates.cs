using System.Net;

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
        <tr><td align="center" style="padding:86px 31px 278px;">
        <table role="presentation" width="339" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:339px;">
        <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:14px;">
        <tr><td><img src="{{ASSET_BASE_URL}}/verify-hero.png" alt="Verify your email" width="339" style="display:block;width:100%;max-width:339px;height:auto;border-radius:14px;border:0;"></td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="25" style="height:25px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;background-image:linear-gradient(#000000,#000000);border-radius:14px;">
        <tr><td align="center" valign="middle" height="97" style="height:97px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr><td align="center" style="width:190px;font-family:'Courier New',Courier,monospace;font-size:8px;line-height:12px;letter-spacing:2px;text-transform:uppercase;color:#FFFFFF;padding-bottom:17px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">Your verification code</div></div></td></tr>
        <tr><td align="center" style="width:190px;font-family:'Courier New',Courier,monospace;font-size:24px;line-height:24px;letter-spacing:16px;color:#FFFFFF;padding-left:16px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">{{OTP}}</div></div></td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="17" style="height:17px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td align="center" valign="middle" height="97" style="height:97px;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#ADADAD;padding:0 20px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">This code expires in <strong style="font-weight:600;color:#FFFFFF;">{{OTP_TTL}} minutes</strong><br>If you did not create a Mixe account for this, please ignore</div></div></td></tr>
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
        <tr><td align="center" style="padding:86px 31px 278px;">
        <table role="presentation" width="339" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:339px;">
        <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius:14px;">
        <tr><td><img src="{{ASSET_BASE_URL}}/reset-hero.png" alt="Reset your password" width="339" style="display:block;width:100%;max-width:339px;height:auto;border-radius:14px;border:0;"></td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="25" style="height:25px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;background-image:linear-gradient(#000000,#000000);border-radius:14px;">
        <tr><td align="center" valign="middle" height="97" style="height:97px;">
        <a href="{{RESET_URL}}" style="display:inline-block;border-radius:10px;"><img src="{{ASSET_BASE_URL}}/reset-button.png" alt="Reset password" width="171" height="48" style="display:block;width:171px;height:48px;border:0;border-radius:10px;"></a>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="17" style="height:17px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td align="center" valign="middle" height="97" style="height:97px;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#ADADAD;padding:0 20px;"><div class="gmail-blend-screen"><div class="gmail-blend-difference">This link expires in <strong style="font-weight:600;color:#FFFFFF;">{{RESET_TTL}} minutes</strong><br>If you did not request a password reset, please ignore</div></div></td></tr>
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
}
