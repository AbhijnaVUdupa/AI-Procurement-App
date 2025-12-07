using Microsoft.EntityFrameworkCore;
using RfpManagement.Data;
using RfpManagement.Models;
using RfpManagement.Services;

var builder = WebApplication.CreateBuilder(args);

// Services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.AllowAnyHeader().AllowAnyMethod().AllowCredentials()
              .WithOrigins("http://localhost:5173"));
});

// DB
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// AI + Email services
builder.Services.AddHttpClient();
builder.Services.AddSingleton<GroqService>();
builder.Services.AddSingleton<EmailService>();
builder.Services.AddScoped<EmailReceiverService>();


// 🔥 MUST be registered BEFORE app.Build()
//builder.Services.AddHostedService<EmailPollWorker>();

var app = builder.Build();

// ---------- Seed Vendor Master ----------
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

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

// Middlewares
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowFrontend");
app.UseAuthorization();
app.MapControllers();
app.Run();
