namespace RfpManagement.Models;

public class Proposal
{
    public int Id { get; set; }
    public int RfpId { get; set; }
    public Rfp? Rfp { get; set; }

    public int VendorId { get; set; }
    public Vendor? Vendor { get; set; }

    public decimal TotalPrice { get; set; }
    public string PaymentTerms { get; set; } = "";
    public string Warranty { get; set; } = "";

    public List<ProposalItem> Items { get; set; } = new();
    public List<Attachment> Attachments { get; set; } = new();
}
