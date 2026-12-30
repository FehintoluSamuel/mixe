using System.Net;

namespace Mixe.Api.Services;

/// <summary>
/// Transactional authentication email templates.
/// </summary>
public static class EmailTemplates
{
    private const string VerificationTemplate = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Verify your email</title>
        </head>
        <body style="margin:0;padding:0;background-color:#000000;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;">
        <tr><td align="center" style="padding:86px 31px 278px;">
        <table role="presentation" width="339" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:339px;">
        <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;border-radius:14px;">
        <tr><td align="center" valign="middle" height="274" background="{{ASSET_BASE_URL}}/verify-abstract.jpg" bgcolor="#000000" style="height:274px;background-color:#000000;background-image:url('{{ASSET_BASE_URL}}/verify-abstract.jpg');background-size:cover;background-position:center;border-radius:14px;padding:24px 31px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr><td align="center" style="padding-bottom:29px;"><img src="{{ASSET_BASE_URL}}/mixe-logo.png" alt="Mixe" width="60" style="display:block;width:60px;height:auto;border:0;"></td></tr>
        <tr><td align="center" style="font-family:Georgia,'Times New Roman',Times,serif;font-size:24px;line-height:29px;color:#FFFFFF;padding-bottom:4px;">Verify your email</td></tr>
        <tr><td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#FFFFFF;">Hi there, welcome to Mixe. Please use this code to verify your email and start exploring your style</td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="25" style="height:25px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;border-radius:14px;">
        <tr><td align="center" valign="middle" height="97" style="height:97px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr><td align="center" style="width:190px;font-family:'Courier New',Courier,monospace;font-size:8px;line-height:12px;letter-spacing:2px;text-transform:uppercase;color:#FFFFFF;padding-bottom:17px;">Your verification code</td></tr>
        <tr><td align="center" style="width:190px;font-family:'Courier New',Courier,monospace;font-size:24px;line-height:24px;letter-spacing:16px;color:#FFFFFF;padding-left:16px;">{{OTP}}</td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="17" style="height:17px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;border-radius:14px;">
        <tr><td align="center" valign="middle" height="97" style="height:97px;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#FFFFFF;padding:0 20px;">This code expires in <strong style="font-weight:600;color:#FFFFFF;">{{OTP_TTL}} minutes</strong><br>If you did not create a Mixe account for this, please ignore</td></tr>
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
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Reset your password</title>
        </head>
        <body style="margin:0;padding:0;background-color:#000000;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;">
        <tr><td align="center" style="padding:86px 31px 278px;">
        <table role="presentation" width="339" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:339px;">
        <tr><td>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;border-radius:14px;">
        <tr><td align="center" valign="middle" height="274" background="{{ASSET_BASE_URL}}/verify-abstract.jpg" bgcolor="#000000" style="height:274px;background-color:#000000;background-image:url('{{ASSET_BASE_URL}}/verify-abstract.jpg');background-size:cover;background-position:center;border-radius:14px;padding:24px 31px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr><td align="center" style="padding-bottom:29px;"><img src="{{ASSET_BASE_URL}}/mixe-logo.png" alt="Mixe" width="60" style="display:block;width:60px;height:auto;border:0;"></td></tr>
        <tr><td align="center" style="font-family:Georgia,'Times New Roman',Times,serif;font-size:24px;line-height:29px;color:#FFFFFF;padding-bottom:4px;">Reset your password</td></tr>
        <tr><td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#FFFFFF;">Hi there, we received a request to reset your Mixe password. Use the button below to choose a new one.</td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="25" style="height:25px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;border-radius:14px;">
        <tr><td align="center" valign="middle" height="97" style="height:97px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;border:1px solid #FFFFFF;border-radius:10px;">
        <tr><td align="center" style="border-radius:10px;"><a href="{{RESET_URL}}" style="display:inline-block;padding:14px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:20px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:10px;">Reset password</a></td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="17" style="height:17px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;border-radius:14px;">
        <tr><td align="center" valign="middle" height="97" style="height:97px;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#FFFFFF;padding:0 20px;">This link expires in <strong style="font-weight:600;color:#FFFFFF;">{{RESET_TTL}} minutes</strong><br>If you did not request a password reset, please ignore</td></tr>
        </table>
        </td></tr></table>
        </td></tr></table>
        </body>
        </html>
        """;

    public static string Verification(string otp, int otpTtlMinutes, string assetBaseUrl) =>
        VerificationTemplate
            .Replace("{{ASSET_BASE_URL}}", WebUtility.HtmlEncode(assetBaseUrl.TrimEnd('/')))
            .Replace("{{OTP}}", WebUtility.HtmlEncode(otp))
            .Replace("{{OTP_TTL}}", WebUtility.HtmlEncode(otpTtlMinutes.ToString()));

    public static string PasswordReset(string resetUrl, int ttlMinutes, string assetBaseUrl) =>
        PasswordResetTemplate
            .Replace("{{ASSET_BASE_URL}}", WebUtility.HtmlEncode(assetBaseUrl.TrimEnd('/')))
            .Replace("{{RESET_URL}}", WebUtility.HtmlEncode(resetUrl))
            .Replace("{{RESET_TTL}}", WebUtility.HtmlEncode(ttlMinutes.ToString()));
}
