namespace RfpManagement.Models;

public class Attachment
{
    public int Id { get; set; }
    public int ProposalId { get; set; }
    public Proposal Proposal { get; set; } = null!;
    public string FileName { get; set; } = "";
    public byte[] Data { get; set; } = Array.Empty<byte>();
}

