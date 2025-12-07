using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace RfpManagement.Services
{
    public class GroqService
    {
        private readonly HttpClient _httpClient;

        public GroqService(IConfiguration config, IHttpClientFactory httpClientFactory)
        {
            var apiKey = config["Groq:ApiKey"];
            _httpClient = httpClientFactory.CreateClient();
            _httpClient.BaseAddress = new Uri("https://api.groq.com/openai/v1/");
            _httpClient.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", apiKey);
        }


        //this is the core function that interacts with groq AI API
        private async Task<string> CallGroqChatAsync(string prompt)
        {
            var body = new
            {
                model = "llama-3.3-70b-versatile",
                messages = new[]
                {
                    new { role = "user", content = prompt }
                }
            };

            var content = new StringContent(
                JsonSerializer.Serialize(body),
                Encoding.UTF8,
                "application/json"
            );

            var res = await _httpClient.PostAsync("chat/completions", content);
            res.EnsureSuccessStatusCode();
            var json = await res.Content.ReadAsStringAsync();

            using var doc = JsonDocument.Parse(json);
            return doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? "";
        }

        // Ensures AI returns ONLY pure JSON
        //convert natural language RFP to structured json
        public async Task<string> ParseRfpFromNlAsync(string nl)
            => await CallGroqChatAsync(
                $"Convert this text into STRICT JSON matching this model exactly:\n\n" +
                "{\n  \"title\":\"\",\n  \"description\":\"\",\n  \"budget\":0,\n  \"deliveryDays\":0,\n  \"paymentTerms\":\"\",\n  \"warranty\":\"\",\n  \"items\": [ {\"name\":\"\", \"quantity\":0, \"unitPrice\":0} ]\n}\n\n" +
                "Return ONLY valid JSON. No explanation, no extra text.\n\n" +
                nl
            );

        //converts vendors messy email into JSON
        public async Task<string> ParseProposalFromTextAsync(string text)
           => await CallGroqChatAsync(
               $"Convert this proposal text into STRICT JSON. Return ONLY valid JSON.\n\n{text}"
           );


        //compare multiple vendor proposal against RFP and return summary and recommendation
        public async Task<string> CompareProposalsAsync(object proposals, object rfp)
        {

            string prompt =
    "You are an expert procurement evaluator. Compare these vendor proposals:\n\n" +
    JsonSerializer.Serialize(proposals) +
    "\n\nRFP Requirements:\n" +
    JsonSerializer.Serialize(rfp) +
    "\n\nReturn STRICT JSON. Fill in the summaries and recommendation with meaningful text based on the proposals and RFP. Example format:\n\n" +
    "{\n" +
    "  \"summaries\": [\n" +
    "    {\n" +
    "      \"vendor\": \"Vendor A\",\n" +
    "      \"score\": 85,\n" +
    "      \"summary\": \"Vendor A meets most RFP requirements but is slightly over budget.\"\n" +
    "    }\n" +
    "  ],\n" +
    "  \"recommendation\": \"Select Vendor A due to overall compliance and cost-effectiveness.\"\n" +
    "}\n\n" +
    "Return ONLY valid JSON. Do NOT leave summary or recommendation blank.";



            return await CallGroqChatAsync(prompt);
        }


    }
}
