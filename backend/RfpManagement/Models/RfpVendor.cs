namespace RfpManagement.Models;

public class RfpVendor
{
    public int Id { get; set; }

    public int RfpId { get; set; }
    public Rfp Rfp { get; set; } = null!;

    public int VendorId { get; set; }
    public Vendor Vendor { get; set; } = null!;

    public DateTime InvitedAt { get; set; } = DateTime.UtcNow;
}