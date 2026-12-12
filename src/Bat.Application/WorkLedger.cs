using System.Globalization;
using System.Text;
using Timer.Core;

namespace Bat.Application;

// One development record for ordinary work and meetings. No series are generated here.
public sealed record WorkBlock(Guid Id, int Revision, string Day, string Account, int Start, int End,
    string Description, bool Meeting, string Treatment, List<Guid> NoteIds);
public sealed record CreditRow(string Id, string Day, string Account, string Description, decimal Start,
    decimal End, decimal GrossMinutes, decimal ElapsedMinutes, decimal CreditedMinutes, bool Meeting,
    string Treatment, bool Editable, int Revision, List<Guid> NoteIds);
public sealed record DayCredit(string Day, decimal Minutes);
public sealed record AccountCredit(string Account, decimal Minutes);
public sealed record WeekCredit(string Start, decimal Minutes, List<AccountCredit> Accounts);
public sealed record LedgerView(List<CreditRow> Rows, List<DayCredit> Days, List<WeekCredit> Weeks);

public static class WorkLedger
{
    private sealed record Slice(string Id, DateTime Start, DateTime End, string Account, string Description,
        bool Meeting, string Treatment, bool Editable, int Revision, List<Guid> NoteIds);

    public static bool ValidDay(string value) => DateOnly.TryParseExact(value, "yyyy-MM-dd",
        CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    public static bool Valid(WorkBlock? b) => b is not null && b.Id != Guid.Empty && b.Revision >= 0 && ValidDay(b.Day)
        && !string.IsNullOrWhiteSpace(b.Account) && b.Account.Length <= 100 && b.Description is not null
        && b.Description.Length <= 500 && b.Start >= 0 && b.Start < b.End && b.End <= 1440
        && b.Treatment is "work" or "reservation" && (b.Meeting || b.Treatment == "work")
        && b.NoteIds is not null && b.NoteIds.All(id => id != Guid.Empty) && b.NoteIds.Distinct().Count() == b.NoteIds.Count;

    public static LedgerView Read(Workspace workspace, ActiveSession? active, DateTime now)
    {
        var slices = new List<Slice>();
        foreach (var b in workspace.Work ?? [])
        {
            var day = DateTime.ParseExact(b.Day, "yyyy-MM-dd", CultureInfo.InvariantCulture);
            slices.Add(new(b.Id.ToString(), day.AddMinutes(b.Start), day.AddMinutes(b.End), b.Account,
                b.Description, b.Meeting, b.Treatment, true, b.Revision, b.NoteIds));
        }
        for (var i = 0; i < workspace.Sessions.Count; i++)
        {
            var row = workspace.Sessions[i];
            AddSlices("core-" + i, row.From, row.To, row.Account, "Live recording");
        }
        if (active is not null && now > active.Start) AddSlices("live", active.Start, now, active.Account, "Live recording");

        var rows = new List<CreditRow>(); var days = new List<DayCredit>();
        foreach (var group in slices.GroupBy(s => s.Start.Date).OrderBy(g => g.Key))
        {
            var input = group.Select(s => (Slice: s, CountEnd: s.Treatment == "work" ? Min(s.End, now) : s.Start)).ToList();
            var credited = input.ToDictionary(i => i.Slice.Id, _ => 0m);
            var cuts = input.Where(i => i.CountEnd > i.Slice.Start).SelectMany(i => new[] { i.Slice.Start.Ticks, i.CountEnd.Ticks }).Distinct().Order().ToArray();
            decimal union = 0;
            for (var n = 0; n < cuts.Length - 1; n++)
            {
                var a = cuts[n]; var b = cuts[n + 1];
                var participants = input.Where(i => i.Slice.Start.Ticks <= a && i.CountEnd.Ticks >= b).ToList();
                if (participants.Count == 0) continue;
                var minutes = (b - a) / (decimal)TimeSpan.TicksPerMinute; union += minutes;
                var accounts = participants.GroupBy(i => i.Slice.Account, StringComparer.Ordinal).OrderBy(g => g.Key, StringComparer.Ordinal).ToList();
                decimal assigned = 0;
                for (var nAccount = 0; nAccount < accounts.Count; nAccount++)
                {
                    var account = accounts[nAccount].ToList();
                    var share = nAccount == accounts.Count - 1 ? minutes - assigned : minutes / accounts.Count;
                    assigned += share; decimal assignedRows = 0;
                    for (var nRow = 0; nRow < account.Count; nRow++)
                    {
                        var amount = nRow == account.Count - 1 ? share - assignedRows : share / account.Count;
                        credited[account[nRow].Slice.Id] += amount; assignedRows += amount;
                    }
                }
            }
            var day = group.Key.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            days.Add(new(day, union));
            foreach (var (s, end) in input)
                rows.Add(new(s.Id, day, s.Account, s.Description, (decimal)s.Start.TimeOfDay.TotalMinutes,
                    (decimal)(s.End - group.Key).TotalMinutes, (s.End.Ticks - s.Start.Ticks) / (decimal)TimeSpan.TicksPerMinute,
                    Math.Max(0, end.Ticks - s.Start.Ticks) / (decimal)TimeSpan.TicksPerMinute, credited[s.Id], s.Meeting,
                    s.Treatment, s.Editable, s.Revision, s.NoteIds));
        }
        var weeks = days.GroupBy(d => WeekStart(d.Day)).Select(g => new WeekCredit(g.Key, g.Sum(d => d.Minutes),
            rows.Where(r => WeekStart(r.Day) == g.Key && r.CreditedMinutes > 0).GroupBy(r => r.Account)
                .Select(a => new AccountCredit(a.Key, a.Sum(r => r.CreditedMinutes))).OrderBy(a => a.Account).ToList())).ToList();
        return new(rows.OrderBy(r => r.Day).ThenBy(r => r.Start).ThenBy(r => r.Id).ToList(), days, weeks);

        void AddSlices(string id, DateTime start, DateTime end, string account, string description)
        {
            while (start < end)
            {
                var next = Min(end, start.Date.AddDays(1));
                slices.Add(new(id + "-" + start.ToString("yyyyMMdd"), start, next, account, description, false, "work", false, 0, []));
                start = next;
            }
        }
    }

    public static string WeekStart(string day)
    {
        var date = DateOnly.ParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture);
        return date.AddDays(-((int)date.DayOfWeek + 6) % 7).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
    }

    public static string WeekText(LedgerView view, string day)
    {
        var start = DateOnly.ParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture);
        start = start.AddDays(-((int)start.DayOfWeek + 6) % 7);
        var end = start.AddDays(7).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var first = start.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var text = new StringBuilder("Date\tAccount\tDescription\tFrom\tTo\tInterval minutes\tCredited minutes\n");
        foreach (var r in view.Rows.Where(r => string.CompareOrdinal(r.Day, first) >= 0 && string.CompareOrdinal(r.Day, end) < 0 && r.Treatment == "work" && r.ElapsedMinutes > 0))
            text.AppendJoin('\t', r.Day, Clean(r.Account), Clean(r.Description), Clock(r.Start), Clock(r.End), Number(r.GrossMinutes), Number(r.CreditedMinutes)).Append('\n');
        return text.ToString();
    }
    private static string Clean(string value)
    {
        var cleaned = value.Replace('\t', ' ').Replace('\r', ' ').Replace('\n', ' ');
        // Spreadsheet programs must treat user-authored descriptions as text.
        return cleaned.Length > 0 && "=+-@".Contains(cleaned.TrimStart().FirstOrDefault()) ? "'" + cleaned : cleaned;
    }
    private static string Number(decimal value) => value.ToString("0.######", CultureInfo.InvariantCulture);
    private static string Clock(decimal minute) => $"{(int)(minute / 60):00}:{(int)(minute % 60):00}";
    private static DateTime Min(DateTime a, DateTime b) => a < b ? a : b;
}
