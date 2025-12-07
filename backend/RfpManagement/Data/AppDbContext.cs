using Microsoft.EntityFrameworkCore;
using RfpManagement.Models;

namespace RfpManagement.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Rfp> Rfps { get; set; }
        public DbSet<RfpItem> RfpItems { get; set; }
        public DbSet<Vendor> Vendors { get; set; }
        public DbSet<Proposal> Proposals { get; set; }
        public DbSet<ProposalItem> ProposalItems { get; set; }
        public DbSet<Attachment> Attachments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // --------------------------
            // DECIMAL PRECISION FIXES
            // --------------------------

            // RFP Budget (decimal)
            modelBuilder.Entity<Rfp>()
                .Property(r => r.Budget)
                .HasPrecision(18, 2);

            // Proposal total price (decimal)
            modelBuilder.Entity<Proposal>()
                .Property(p => p.TotalPrice)
                .HasPrecision(18, 2);

            // Proposal Item price (decimal)
            modelBuilder.Entity<ProposalItem>()
                .Property(i => i.Price)
                .HasPrecision(18, 2);

            base.OnModelCreating(modelBuilder);
        }
    }
}
