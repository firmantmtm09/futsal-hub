namespace api.Models;

public class MatchReport
{
    public int Id { get; set; }
    public int TournamentId { get; set; }
    public string Opponent { get; set; } = string.Empty; // misal: SMAN 88 / Lawan A
    public string Score { get; set; } = string.Empty; // misal: 4-2
    public string Date { get; set; } = string.Empty; // YYYY-MM-DD
    public string Notes { get; set; } = string.Empty;
    public List<PlayerMatchStat> Stats { get; set; } = new();
}

public class PlayerMatchStat
{
    public int Id { get; set; }
    public int MatchReportId { get; set; }
    public int PlayerId { get; set; }
    public string PlayerName { get; set; } = string.Empty;
    public int MinutesPlayed { get; set; }
    public int Goals { get; set; }
    public int Assists { get; set; }
    public int YellowCards { get; set; }
    public double Rating { get; set; } = 7.0; // 1.0 - 10.0
    public string Evaluation { get; set; } = string.Empty;
}