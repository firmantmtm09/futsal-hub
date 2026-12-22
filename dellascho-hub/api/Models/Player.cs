namespace api.Models;

public class Player
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int JerseyNumber { get; set; }
    public string Position { get; set; } = string.Empty; // Anchor, Flank, Pivot, GK
    public string Status { get; set; } = "Fit"; // Fit, Cedera, Istirahat
    public string Phone { get; set; } = string.Empty; // format 628xxx
    public string Email { get; set; } = string.Empty;
}