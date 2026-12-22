namespace api.Models;

public class TrainingSession
{
    public int Id { get; set; }
    public string Date { get; set; } = string.Empty;
    public string Focus { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public string Notes { get; set; } = string.Empty;
}