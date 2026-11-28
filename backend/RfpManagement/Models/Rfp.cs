namespace RfpManagement.Models;

public class Rfp
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public decimal Budget { get; set; }
    public int DeliveryDays { get; set; }
    public string PaymentTerms { get; set; } = "";
    public string Warranty { get; set; } = "";
    public List<RfpItem> Items { get; set; } = new();
    public List<Proposal> Proposals { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string? BestVendorName { get; set; }
    public string? AiComparisonResult { get; set; }

    public bool IsVisibleInHistory { get; set; } = true;
}
