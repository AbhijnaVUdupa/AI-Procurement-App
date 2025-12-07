using System.Text.Json.Serialization;

namespace RfpManagement.Models
{
    public class ParsedProposalItem
    {
        [JsonPropertyName("name")]
        public string Name { get; set; } = "";

        [JsonPropertyName("price")]
        public decimal Price { get; set; }
    }
}
