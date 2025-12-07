using MailKit.Net.Smtp;
using MimeKit;

namespace RfpManagement.Services;

public class EmailService
{
    private readonly IConfiguration _config;
    public EmailService(IConfiguration config) => _config = config;

    public async Task<bool> SendRfpEmailAsync(string to, string subject, string html)
    {
        // Skip sending if 'to' is null/empty or invalid
        if (string.IsNullOrWhiteSpace(to))
        {
            Console.WriteLine("Cannot send email: 'to' address is empty.");
            return false;
        }

        try
        {
            var msg = new MimeMessage();
            msg.From.Add(new MailboxAddress("Procurement", _config["Email:SmtpUser"]));
            msg.To.Add(MailboxAddress.Parse(to));
            msg.Subject = subject;
            msg.Body = new TextPart("html") { Text = html };

            using var client = new SmtpClient();
            await client.ConnectAsync(
                _config["Email:SmtpHost"],
                int.Parse(_config["Email:SmtpPort"]),
                MailKit.Security.SecureSocketOptions.StartTls
            );

            await client.AuthenticateAsync(_config["Email:SmtpUser"], _config["Email:SmtpPass"]);
            await client.SendAsync(msg);
            await client.DisconnectAsync(true);

            return true;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Failed to send email to {to}: {ex.Message}");
            return false;
        }
    }
}
