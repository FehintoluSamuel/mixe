using System.Net;

namespace Mixe.Api.Services;

/// <summary>
/// Renders transactional authentication emails matching the Mixe FigCraft design.
/// </summary>
public static class EmailTemplates
{
    private const string Black = "#000000";
    private const string Charcoal = "#2B2C31";
    private const string White = "#FFFFFF";

    /// <summary>
    /// Email verification message matching the "Email CVereify" design.
    /// </summary>
    public static string Verification(
        string otp,
        int otpTtlMinutes,
        string assetBaseUrl)
    {
        var code = WebUtility.HtmlEncode(otp);
        return Design(
            assetBaseUrl,
            heading: "Verify your email",
            intro: "Hi there, welcome to Mixe. Please use this code to verify your email and start exploring your style",
            middleCard: $@"<tr><td width=""339"" height=""97"" valign=""top"" bgcolor=""{Charcoal}"" style=""border-radius:14px;"">
              <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""100%"">
                <tr><td align=""center"" style=""padding:21px 0 0;"">
                  <div style=""font-family:'IBM Plex Mono',monospace;font-size:8px;font-weight:400;line-height:12px;letter-spacing:2px;text-transform:uppercase;color:{White};"">Your verification code</div>
                </td></tr>
                <tr><td align=""center"" style=""padding:17px 0 0;"">
                  <div style=""font-family:'IBM Plex Mono',monospace;font-size:24px;font-weight:400;line-height:24px;letter-spacing:16px;text-indent:16px;color:{White};white-space:nowrap;"">{code}</div>
                </td></tr>
              </table>
            </td></tr>",
            footer: $@"This code expires in <strong style=""font-weight:600;"">{otpTtlMinutes} minutes</strong>.<br>
              If you did not create a Mixe account for this, please ignore");
    }

    /// <summary>
    /// Password reset message in the same visual language as the verification email.
    /// </summary>
    public static string PasswordReset(
        string resetUrl,
        int ttlMinutes,
        string assetBaseUrl)
    {
        var link = WebUtility.HtmlEncode(resetUrl);
        return Design(
            assetBaseUrl,
            heading: "Reset your password",
            intro: "We received a request to reset your Mixe password. Use the button below to choose a new one and get back to mixing.",
            middleCard: $@"<tr><td width=""339"" height=""97"" valign=""middle"" align=""center"" bgcolor=""{Charcoal}"" style=""border-radius:14px;"">
              <a href=""{link}"" style=""display:inline-block;background-color:{White};color:{Charcoal};font-family:'Onest',Arial,sans-serif;font-size:13px;font-weight:600;line-height:20px;text-decoration:none;border-radius:999px;padding:13px 30px;"">Reset password</a>
            </td></tr>",
            footer: $@"This link expires in <strong style=""font-weight:600;"">{ttlMinutes} minutes</strong>.<br>
              If you did not request a password reset, please ignore");
    }

    private static string Design(
        string assetBaseUrl,
        string heading,
        string intro,
        string middleCard,
        string footer)
    {
        var baseUrl = assetBaseUrl.TrimEnd('/');
        var logoUrl = $"{baseUrl}/mixe-logo.png";
        var abstractUrl = $"{baseUrl}/verify-abstract.jpg";

        return "<!DOCTYPE html><html><head><meta charset=\"utf-8\">"
            + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"></head>"
            + $"<body style=\"margin:0;padding:0;background-color:{Black};\">"
            + $"<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" width=\"100%\" style=\"background-color:{Black};\">"
            + $"<tr><td align=\"center\" style=\"padding:86px 0 60px;\">"
            + $"<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" width=\"402\" style=\"width:402px;max-width:100%;background-color:{Black};\">"

            + $@"<tr><td width=""339"" height=""274"" valign=""top"" bgcolor=""{Charcoal}"" style=""border-radius:14px;background-image:url('{abstractUrl}');background-size:415px 523px;background-position:-42px -20px;background-repeat:no-repeat;"">
                 <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""100%"">
                   <tr><td align=""center"" style=""padding:29px 0 0;"">
                     <img src=""{logoUrl}"" width=""60"" height=""19"" alt=""Mixe"" style=""display:block;border:0;width:60px;height:19px;"">
                   </td></tr>
                 </table>
                 <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""190"" align=""center"" style=""width:190px;margin:19px auto 0;"">
                   <tr><td align=""center"" style=""font-family:'Instrument Serif',Georgia,serif;font-size:24px;font-weight:400;line-height:30px;color:{White};"">{WebUtility.HtmlEncode(heading)}</td></tr>
                   <tr><td align=""center"" style=""padding:3px 0 0;font-family:'Onest',Arial,sans-serif;font-size:10px;font-weight:300;line-height:15px;color:{White};opacity:0.56;"">{WebUtility.HtmlEncode(intro)}</td></tr>
                 </table>
               </td></tr>"

            + $"<tr><td height=\"25\" style=\"line-height:25px;font-size:0;\">&nbsp;</td></tr>"
            + middleCard
            + $"<tr><td height=\"17\" style=\"line-height:17px;font-size:0;\">&nbsp;</td></tr>"

            + $@"<tr><td width=""339"" height=""97"" valign=""top"">
                 <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""298"" align=""center"" style=""width:298px;margin:34px auto 0;"">
                   <tr><td align=""center"" style=""font-family:'Onest',Arial,sans-serif;font-size:10px;font-weight:300;line-height:15px;color:{White};opacity:0.68;"">{footer}</td></tr>
                 </table>
               </td></tr>"

            + "</table></td></tr></table></body></html>";
    }
}
