using System.Net;

namespace Mixe.Api.Services;

/// <summary>
/// Transactional authentication email templates supplied by the frontend design.
/// </summary>
public static class EmailTemplates
{
    private const string VerificationTemplate = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="utf-8">
        <meta name="color-scheme" content="light only">
        <meta name="supported-color-schemes" content="light only">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Verify your email</title>
        </head>
        <body style="margin:0;padding:0;background-color:#000000;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;">
        <tr><td align="center" style="padding:86px 31px 278px;">
        <table role="presentation" width="339" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:339px;">
        <tr><td height="274" valign="top" bgcolor="#2B2C31" style="height:274px;background-color:#2B2C31;background-image:url('{{ASSET_BASE_URL}}/verify-abstract.png');background-repeat:no-repeat;background-size:415px 523px;background-position:-42px 20px;border-radius:14px;">
        <table role="presentation" width="190" cellpadding="0" cellspacing="0" border="0" align="center" style="width:190px;">
        <tr><td height="29" style="height:29px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" height="19" style="height:19px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr>
        <td valign="middle" style="font-size:0;line-height:0;padding:0 4px 0 0;">
        <span style="display:inline-block;width:12.96px;height:12.07px;border:0.81px solid #E5E3E0;border-radius:1.38px;box-sizing:border-box;vertical-align:top;"></span><span style="display:inline-block;width:12.96px;height:12.07px;border:0.81px solid #E5E3E0;border-radius:1.38px;box-sizing:border-box;vertical-align:top;margin-left:-9.6px;margin-top:3.58px;"></span>
        </td>
        <td valign="middle" style="font-family:Georgia,'Times New Roman',Times,serif;font-size:16.26px;line-height:19px;color:#FFFFFF;white-space:nowrap;"><i>mixe</i><span style="font-family:Arial,Helvetica,sans-serif;font-style:normal;font-weight:600;">.</span></td>
        </tr>
        </table>
        </td></tr>
        <tr><td height="19" style="height:19px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" height="35" style="height:35px;font-family:Georgia,'Times New Roman',Times,serif;font-size:24px;font-weight:400;line-height:35px;color:#FFFFFF;white-space:nowrap;">Verify your email</td></tr>
        <tr><td height="3" style="height:3px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:400;line-height:15px;color:#FFFFFF;opacity:0.56;">Hi there, welcome to Mixe. Please use this code to verify your email and start exploring your style</td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="25" style="height:25px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#2B2C31" style="background-color:#2B2C31;border-radius:14px;">
        <tr><td height="97" valign="top" style="height:97px;">
        <table role="presentation" width="190" cellpadding="0" cellspacing="0" border="0" align="center" style="width:190px;">
        <tr><td height="21" style="height:21px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" height="12" style="height:12px;font-family:'Courier New',Courier,monospace;font-size:8px;font-weight:400;line-height:12px;letter-spacing:2px;text-transform:uppercase;color:#FFFFFF;">Your verification code</td></tr>
        <tr><td height="17" style="height:17px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" height="18" style="height:18px;font-family:'Courier New',Courier,monospace;font-size:24px;font-weight:400;line-height:24px;letter-spacing:16px;color:#FFFFFF;padding-left:16px;">{{OTP}}</td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="17" style="height:17px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td align="center" valign="middle" height="97" style="height:97px;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#ADADAD;padding:0 20px;">This code expires in <strong style="font-weight:700;color:#FFFFFF;">{{OTP_TTL}} minutes</strong><br>If you did not create a Mixe account for this, please ignore</td></tr></table>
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
        </head>
        <body style="margin:0;padding:0;background-color:#000000;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000;">
        <tr><td align="center" style="padding:86px 31px 278px;">
        <table role="presentation" width="339" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:339px;">
        <tr><td height="274" valign="top" bgcolor="#2B2C31" style="height:274px;background-color:#2B2C31;background-image:url('{{ASSET_BASE_URL}}/verify-abstract.png');background-repeat:no-repeat;background-size:415px 523px;background-position:-42px 20px;border-radius:14px;">
        <table role="presentation" width="190" cellpadding="0" cellspacing="0" border="0" align="center" style="width:190px;">
        <tr><td height="29" style="height:29px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" height="19" style="height:19px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr>
        <td valign="middle" style="font-size:0;line-height:0;padding:0 4px 0 0;">
        <span style="display:inline-block;width:12.96px;height:12.07px;border:0.81px solid #E5E3E0;border-radius:1.38px;box-sizing:border-box;vertical-align:top;"></span><span style="display:inline-block;width:12.96px;height:12.07px;border:0.81px solid #E5E3E0;border-radius:1.38px;box-sizing:border-box;vertical-align:top;margin-left:-9.6px;margin-top:3.58px;"></span>
        </td>
        <td valign="middle" style="font-family:Georgia,'Times New Roman',Times,serif;font-size:16.26px;line-height:19px;color:#FFFFFF;white-space:nowrap;"><i>mixe</i><span style="font-family:Arial,Helvetica,sans-serif;font-style:normal;font-weight:600;">.</span></td>
        </tr>
        </table>
        </td></tr>
        <tr><td height="19" style="height:19px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" height="35" style="height:35px;font-family:Georgia,'Times New Roman',Times,serif;font-size:24px;font-weight:400;line-height:35px;color:#FFFFFF;white-space:nowrap;">Reset your password</td></tr>
        <tr><td height="3" style="height:3px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:400;line-height:15px;color:#FFFFFF;opacity:0.56;">Hi there, we received a request to reset your Mixe password. Use the button below to choose a new one.</td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="25" style="height:25px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#2B2C31" style="background-color:#2B2C31;border-radius:14px;">
        <tr><td align="center" valign="middle" height="97" style="height:97px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="background-color:#FFFFFF;border-radius:10px;">
        <tr><td align="center" style="border-radius:10px;"><a href="{{RESET_URL}}" style="display:inline-block;padding:14px 32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:20px;font-weight:700;color:#000000;text-decoration:none;border-radius:10px;">Reset password</a></td></tr>
        </table>
        </td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="17" style="height:17px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td align="center" valign="middle" height="97" style="height:97px;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#ADADAD;padding:0 20px;">This link expires in <strong style="font-weight:700;color:#FFFFFF;">{{RESET_TTL}} minutes</strong><br>If you did not request a password reset, please ignore</td></tr></table>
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
