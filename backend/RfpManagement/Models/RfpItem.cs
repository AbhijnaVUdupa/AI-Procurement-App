namespace RfpManagement.Models;

public class RfpItem
{
    public int Id { get; set; }
    public string ItemName { get; set; } = "";
    public int Quantity { get; set; }
    public string Specs { get; set; } = "";

    public int RfpId { get; set; }
    public Rfp Rfp { get; set; } = null!;
}
