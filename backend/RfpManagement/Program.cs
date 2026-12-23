using Microsoft.EntityFrameworkCore;
using RfpManagement.Data;
using RfpManagement.Models;
using RfpManagement.Services;
using Microsoft.Data.SqlClient;
var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection");

try
{
    using var connection = new SqlConnection(connectionString);
    connection.Open();

    Console.WriteLine("Database connection successful!");
}
catch (Exception ex)
{
    Console.WriteLine("Database connection failed!");
    Console.WriteLine(ex.Message);
}

// Services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS
// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()
              .WithOrigins(
                  "http://localhost:5173",
                  "https://ai-procurement-app-tan.vercel.app"
              ));
});

// DB
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// AI + Email services
builder.Services.AddHttpClient();
builder.Services.AddSingleton<GroqService>();


// 🔥 MUST be registered BEFORE app.Build()
//builder.Services.AddHostedService<EmailPollWorker>();

var app = builder.Build();

// ---------- Seed Vendor Master ----------
// ---------- Seed Vendor Master ----------
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var connection = db.Database.GetDbConnection();

    Console.WriteLine($"EF Server: {connection.DataSource}");
    Console.WriteLine($"EF Database: {connection.Database}");

    connection.Open();

    try
    {
        using (var command = connection.CreateCommand())
        {
            command.CommandText = @"
                SELECT
                    DB_NAME() + ' | ' +
                    COALESCE(
                        OBJECT_SCHEMA_NAME(OBJECT_ID('dbo.Vendors')) + '.' +
                        OBJECT_NAME(OBJECT_ID('dbo.Vendors')),
                        'Vendors NOT FOUND'
                    )";

            Console.WriteLine("EF Database Check: " + command.ExecuteScalar());
        }

        using (var command = connection.CreateCommand())
        {
            command.CommandText = @"
                SELECT physical_name
                FROM sys.database_files";

            using (var reader = command.ExecuteReader())
            {
                while (reader.Read())
                {
                    Console.WriteLine("EF Database File: " + reader.GetString(0));
                }
            }
        }
    }
    finally
    {
        connection.Close();
    }

    // Existing vendor seeding
    if (!db.Vendors.Any())
    {
        db.Vendors.AddRange(
            new Vendor { VendorName = "TechCorp Solutions", Email = "vendor1@example.com" },
            new Vendor { VendorName = "SmartWare Ltd", Email = "vendor2@example.com" },
            new Vendor { VendorName = "DigitalGear", Email = "vendor3@example.com" }
        );

        db.SaveChanges();
    }
}
// ----------------------------------------
// ----------------------------------------

// Middlewares
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapMethods("/api/health", new[] { "GET", "HEAD" }, () => Results.Ok(new { status = "awake" }));
app.MapControllers();
app.Run();
