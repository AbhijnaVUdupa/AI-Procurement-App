namespace RfpManagement.Models;

public class ProposalItem
{
    public int Id { get; set; }
    public int ProposalId { get; set; }
    public Proposal Proposal { get; set; } = null!;
    public string ItemName { get; set; } = "";
    public decimal Price { get; set; }
}
