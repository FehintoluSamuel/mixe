using System.Net;

namespace Mixe.Api.Services;

/// <summary>
/// Renders transactional authentication emails in the Mixe brand style.
/// </summary>
public static class EmailTemplates
{
    private const string Charcoal = "#2B2C31";
    private const string White = "#FFFFFF";
    private const string Border = "#E5E3E0";

    /// <summary>
    /// Email verification message with the one-time code and a direct verification link.
    /// </summary>
    public static string Verification(
        string otp,
        int otpTtlMinutes,
        string verificationUrl,
        int linkTtlMinutes,
        string assetBaseUrl)
    {
        var code = WebUtility.HtmlEncode(otp);
        var link = WebUtility.HtmlEncode(verificationUrl);
        var abstractUrl = AbstractImageUrl(assetBaseUrl);

        return Shell(
            abstractUrl,
            heading: "Verify your email",
            intro: "Hi there, welcome to Mixe. Please use this code to verify your email and start exploring your style",
            content: $@"
              <tr>
                <td align=""center"" style=""padding:0 31px;"">
                  <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""100%"" style=""max-width:339px;background-color:{Charcoal};border-radius:14px;"">
                    <tr>
                      <td align=""center"" style=""padding:21px 20px 29px;"">
                        <div style=""font-family:'IBM Plex Mono',monospace;font-size:8px;line-height:12px;letter-spacing:2px;text-transform:uppercase;color:{White};"">Your verification code</div>
                        <div style=""font-family:'IBM Plex Mono',monospace;font-size:24px;line-height:32px;letter-spacing:14px;padding-left:14px;color:{White};white-space:nowrap;"">{code}</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td align=""center"" style=""padding:17px 31px 0;"">
                  <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""100%"" style=""max-width:339px;"">
                    <tr>
                      <td align=""center"" style=""font-family:'Onest',Arial,sans-serif;font-size:10px;font-weight:300;line-height:15px;color:{White};opacity:0.68;"">
                        This code expires in <strong style=""font-weight:600;"">{otpTtlMinutes} minutes</strong>.<br>
                        If you did not create a Mixe account for this, please <strong style=""font-weight:600;"">ignore</strong> this email.
                      </td>
                    </tr>
                    <tr>
                      <td align=""center"" style=""padding-top:14px;font-family:'Onest',Arial,sans-serif;font-size:10px;font-weight:300;line-height:15px;color:{White};opacity:0.68;"">
                        Prefer a link? <a href=""{link}"" style=""color:{White};text-decoration:underline;"">Verify your email</a> (expires in {linkTtlMinutes} minutes).
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>");
    }

    /// <summary>
    /// Password reset message with a direct link to choose a new password.
    /// </summary>
    public static string PasswordReset(
        string resetUrl,
        int ttlMinutes,
        string assetBaseUrl)
    {
        var link = WebUtility.HtmlEncode(resetUrl);
        var abstractUrl = AbstractImageUrl(assetBaseUrl);

        return Shell(
            abstractUrl,
            heading: "Reset your password",
            intro: "We received a request to reset your Mixe password. Use the button below to choose a new one and get back to mixing.",
            content: $@"
              <tr>
                <td align=""center"" style=""padding:0 31px;"">
                  <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""100%"" style=""max-width:339px;background-color:{Charcoal};border-radius:14px;"">
                    <tr>
                      <td align=""center"" style=""padding:32px 24px;"">
                        <a href=""{link}"" style=""display:inline-block;background-color:{White};color:{Charcoal};font-family:'Onest',Arial,sans-serif;font-size:13px;font-weight:600;line-height:20px;text-decoration:none;border-radius:999px;padding:13px 30px;"">Reset password</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td align=""center"" style=""padding:17px 31px 0;"">
                  <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""100%"" style=""max-width:339px;"">
                    <tr>
                      <td align=""center"" style=""font-family:'Onest',Arial,sans-serif;font-size:10px;font-weight:300;line-height:15px;color:{White};opacity:0.68;"">
                        This link expires in <strong style=""font-weight:600;"">{ttlMinutes} minutes</strong>.<br>
                        If you did not request a password reset, please <strong style=""font-weight:600;"">ignore</strong> this email.
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>");
    }

    private static string Shell(string abstractUrl, string heading, string intro, string content) =>
        "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"></head>"
        + "<body style=\"margin:0;padding:0;background-color:#000000;\">"
        + "<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" width=\"100%\" style=\"background-color:#000000;\">"
        + "<tr><td align=\"center\" style=\"padding:86px 0 60px;\">"
        + "<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" width=\"402\" style=\"width:402px;max-width:100%;background-color:#000000;\">"
        + $@"
          <tr>
            <td align=""center"" style=""padding:0 31px;"">
              <table role=""presentation"" cellpadding=""0"" cellspacing=""0"" border=""0"" width=""100%"" style=""max-width:339px;background-color:{Charcoal};background-image:url('{abstractUrl}');background-size:cover;background-position:center;border-radius:14px;"">
                <tr>
                  <td align=""center"" style=""padding:29px 20px 38px;"">
                    <div style=""font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:16px;line-height:19px;color:{White};"">mixe<span style=""font-family:'Noto Sans',Arial,sans-serif;font-style:normal;font-weight:500;"">.</span></div>
                  </td>
                </tr>
                <tr>
                  <td align=""center"" style=""padding:0 20px;"">
                    <div style=""font-family:'Instrument Serif',Georgia,serif;font-size:24px;line-height:30px;color:{White};"">{WebUtility.HtmlEncode(heading)}</div>
                  </td>
                </tr>
                <tr>
                  <td align=""center"" style=""padding:12px 20px 0;"">
                    <div style=""font-family:'Onest',Arial,sans-serif;font-size:10px;font-weight:300;line-height:15px;color:{White};opacity:0.56;"">{WebUtility.HtmlEncode(intro)}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          {content}
        "
        + "</table></td></tr></table></body></html>";

    private static string AbstractImageUrl(string assetBaseUrl) =>
        $"{assetBaseUrl.TrimEnd('/')}/verify-abstract.jpg";
}
