namespace RfpManagement.Models
{
    public class CompareProposalDto
    {
        public int ProposalId { get; set; }
        public string VendorName { get; set; } = "";
        public decimal TotalPrice { get; set; }
        public List<CompareProposalItemDto> Items { get; set; } = new();
    }
}
