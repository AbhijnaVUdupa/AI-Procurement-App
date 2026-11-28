using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RfpManagement.Migrations
{
    /// <inheritdoc />
    public partial class AddRfpHistoryFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AiComparisonResult",
                table: "Rfps",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "BestVendorName",
                table: "Rfps",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Rfps",
                type: "datetime2",
                nullable: false,
               defaultValueSql: "GETUTCDATE()");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AiComparisonResult",
                table: "Rfps");

            migrationBuilder.DropColumn(
                name: "BestVendorName",
                table: "Rfps");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Rfps");
        }
    }
}
