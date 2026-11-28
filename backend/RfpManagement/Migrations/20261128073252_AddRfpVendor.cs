using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RfpManagement.Migrations
{
    /// <inheritdoc />
    public partial class AddRfpVendor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "RfpVendors",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RfpId = table.Column<int>(type: "int", nullable: false),
                    VendorId = table.Column<int>(type: "int", nullable: false),
                    InvitedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RfpVendors", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RfpVendors_Rfps_RfpId",
                        column: x => x.RfpId,
                        principalTable: "Rfps",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_RfpVendors_Vendors_VendorId",
                        column: x => x.VendorId,
                        principalTable: "Vendors",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_RfpVendors_RfpId_VendorId",
                table: "RfpVendors",
                columns: new[] { "RfpId", "VendorId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RfpVendors_VendorId",
                table: "RfpVendors",
                column: "VendorId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RfpVendors");
        }
    }
}
