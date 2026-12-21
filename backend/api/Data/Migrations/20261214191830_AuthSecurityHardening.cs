using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Mixe.Api.Data.Migrations
{
    public partial class AuthSecurityHardening : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "SessionFamilyId",
                table: "user_sessions",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "oauth_exchange_tokens",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    TokenHash = table.Column<string>(type: "text", nullable: false),
                    ExpiresAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    UsedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    CreatedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    UpdatedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_oauth_exchange_tokens", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_user_sessions_SessionFamilyId",
                table: "user_sessions",
                column: "SessionFamilyId");

            migrationBuilder.CreateIndex(
                name: "IX_oauth_exchange_tokens_TokenHash",
                table: "oauth_exchange_tokens",
                column: "TokenHash",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_oauth_exchange_tokens_UserId",
                table: "oauth_exchange_tokens",
                column: "UserId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "oauth_exchange_tokens");

            migrationBuilder.DropIndex(
                name: "IX_user_sessions_SessionFamilyId",
                table: "user_sessions");

            migrationBuilder.DropColumn(
                name: "SessionFamilyId",
                table: "user_sessions");
        }
    }
}
