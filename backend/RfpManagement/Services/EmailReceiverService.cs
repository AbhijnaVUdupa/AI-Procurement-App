using MailKit.Net.Imap;
using MailKit.Search;
using MailKit;
using MimeKit;
using RfpManagement.Data;
using RfpManagement.Models;
using RfpManagement.Services;
using System.Text.Json;

public class EmailReceiverService
{
    private readonly IConfiguration _config;
    private readonly GroqService _ai;
    private readonly AppDbContext _db;

    public EmailReceiverService(IConfiguration config, GroqService ai, AppDbContext db)
    {
        _config = config;
        _ai = ai;
        _db = db;
    }

    public async Task CheckInboxForProposalsAsync()
    {
        var host = _config["Email:Imap:Host"];
        var port = int.Parse(_config["Email:Imap:Port"]);
        var username = _config["Email:Imap:Username"];
        var password = _config["Email:Imap:Password"];

        using var client = new ImapClient();
        await client.ConnectAsync(host, port, true);
        await client.AuthenticateAsync(username, password);

        var inbox = client.Inbox;
        await inbox.OpenAsync(FolderAccess.ReadWrite);

        var uids = inbox.Search(SearchQuery.NotSeen);

        foreach (var uid in uids)
        {
            var message = await inbox.GetMessageAsync(uid);
            string fromEmail = message.From.Mailboxes.FirstOrDefault()?.Address ?? "";
            string body = message.TextBody ?? message.HtmlBody ?? "";

            if (string.IsNullOrWhiteSpace(fromEmail))
            {
                await inbox.AddFlagsAsync(uid, MessageFlags.Seen, true);
                continue;
            }

            var vendor = _db.Vendors.FirstOrDefault(v => v.Email == fromEmail);
            if (vendor == null)
            {
                await inbox.AddFlagsAsync(uid, MessageFlags.Seen, true);
                continue;
            }

            string aiJson;
            try
            {
                aiJson = await _ai.ParseProposalFromTextAsync(body);
                if (string.IsNullOrWhiteSpace(aiJson)) throw new Exception("AI returned empty result");
            }
            catch
            {
                await inbox.AddFlagsAsync(uid, MessageFlags.Seen, true);
                continue;
            }

            var parsed = JsonSerializer.Deserialize<ParsedProposalDto>(
                aiJson,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
            );

            if (parsed == null)
            {
                await inbox.AddFlagsAsync(uid, MessageFlags.Seen, true);
                continue;
            }

            int rfpId = ExtractRfpIdFromSubject(message.Subject);
            if (rfpId == 0)
            {
                await inbox.AddFlagsAsync(uid, MessageFlags.Seen, true);
                continue;
            }

            var proposal = new Proposal
            {
                VendorId = vendor.Id,
                RfpId = rfpId,
                TotalPrice = parsed.TotalPrice,
                PaymentTerms = parsed.PaymentTerms ?? "N/A",
                Warranty = parsed.Warranty ?? "N/A",
                Items = parsed.Items?.Select(i => new ProposalItem
                {
                    ItemName = i.Name ?? "",
                    Price = i.Price
                }).ToList() ?? new List<ProposalItem>()
            };

            _db.Proposals.Add(proposal);
            await _db.SaveChangesAsync();

            await inbox.AddFlagsAsync(uid, MessageFlags.Seen, true);
        }

        await client.DisconnectAsync(true);
    }

    private int ExtractRfpIdFromSubject(string subject)
    {
        if (string.IsNullOrWhiteSpace(subject)) return 0;
        foreach (var part in subject.Split(' '))
        {
            if (part.StartsWith("#") && int.TryParse(part.TrimStart('#'), out int id))
                return id;
        }
        var digits = new string(subject.Where(char.IsDigit).ToArray());
        return int.TryParse(digits, out int finalId) ? finalId : 0;
    }
}
