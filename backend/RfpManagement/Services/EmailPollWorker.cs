using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System;
using System.Threading;
using System.Threading.Tasks;

public class EmailPollWorker : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;

    public EmailPollWorker(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    // ⛔ Disable polling for now
    public override Task StartAsync(CancellationToken cancellationToken)
    {
        Console.WriteLine("Email polling DISABLED (StartAsync overridden).");
        return Task.CompletedTask;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // This will NOT run because StartAsync is overridden
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using (var scope = _scopeFactory.CreateScope())
                {
                    var receiver = scope.ServiceProvider.GetRequiredService<EmailReceiverService>();
                    await receiver.CheckInboxForProposalsAsync();
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine("Email polling error: " + ex.Message);
            }

            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
        }
    }
}
