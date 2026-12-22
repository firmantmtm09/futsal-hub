namespace api.Models;

public class Tournament
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty; // misal: AXIS Nation Cup 2026
    public string Date { get; set; } = string.Empty; // YYYY-MM-DD
    public string Location { get; set; } = string.Empty;
    public string SelectedPlayerIds { get; set; } = string.Empty; // contoh: "1,2,4"
}