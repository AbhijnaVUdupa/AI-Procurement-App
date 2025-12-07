using System.Text.Json.Serialization;

namespace RfpManagement.Models
{
    public class ParsedProposalDto
    {
        [JsonPropertyName("totalPrice")]
        public decimal TotalPrice { get; set; }

        [JsonPropertyName("paymentTerms")]
        public string PaymentTerms { get; set; } = "";

        [JsonPropertyName("warranty")]
        public string Warranty { get; set; } = "";

        [JsonPropertyName("items")]
        public List<ParsedProposalItem> Items { get; set; } = new();

    }
}
