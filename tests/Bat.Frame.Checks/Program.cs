using System.Text.Json;
using Bat.Application;
using Bat.Persistence;

var root = Path.Combine(Path.GetTempPath(), "Bat.Frame.Checks-" + Guid.NewGuid());
Directory.CreateDirectory(root);
try
{
    var now = new DateTime(2026, 11, 21, 9, 0, 0, DateTimeKind.Local);
    var service = new WorkspaceService(new DevelopmentStore(root), () => now);
    Reply Send(string type, object payload) => service.Execute(new(1, Guid.NewGuid().ToString(), type, JsonSerializer.SerializeToElement(payload, WorkspaceService.Json)));
    void Check(bool pass, string description) { if (!pass) throw new Exception(description); Console.WriteLine("PASS: " + description); }
    Check(Send("timer.toggle", new { account = "Acme" }).Ok, "Core recording starts");
    var start = service.Read().Workspace.Active!.Start;
    now = now.AddMinutes(12);
    var create = Send("note.create", new { account = "" }); var note = create.State.Workspace.Notes.Single();
    var save = Send("note.save", new { id = note.Id, revision = 0, title = "", account = "Beacon", body = "## Call\n\n> A useful quote.\n\n- Chase approval\n\n[Source](https://example.com)" });
    Check(save.Ok && save.State.Workspace.Notes.Single().Revision == 1, "stable note identity and revision acknowledgement");
    Check(!Send("note.save", new { id = note.Id, revision = 0, title = "stale", account = "", body = "stale" }).Ok, "stale note cannot overwrite acknowledged content");
    var reminder = Send("reminder.create", new { action = "Chase approval", account = "Beacon", due = "2026-11-21T15:00:00+00:00" });
    Check(reminder.Ok && reminder.State.Workspace.Reminders.Single().Account == "Beacon", "reminder is independent of full notes and timer account");
    Check(service.Read().Workspace.Active!.Start == start && service.Read().ActiveAccount == "Acme" && service.Read().ElapsedSeconds == 720, "writing and reminder capture leave Core recording unchanged");
    var before = File.ReadAllText(Path.Combine(root, "workspace.dev.json"));
    File.WriteAllText(Path.Combine(root, "simulate-save-failure"), "");
    var failed = Send("note.save", new { id = note.Id, revision = 1, title = "lost", account = "Beacon", body = "draft" });
    Check(!failed.Ok && service.Read().Workspace.Notes.Single().Body.Contains("quote") && File.ReadAllText(Path.Combine(root, "workspace.dev.json")) == before, "failed write changes neither acknowledged memory nor durable note");
    Check(!Send("timer.toggle", new { account = "Acme" }).Ok && service.Read().ActiveAccount == "Acme", "failed timer command rolls back recording state");
    File.Delete(Path.Combine(root, "simulate-save-failure"));
    service.Checkpoint(); now = now.AddHours(1);
    var reopened = new WorkspaceService(new DevelopmentStore(root), () => now);
    Check(reopened.Read().Workspace.Notes.Single().Id == note.Id && reopened.Read().Workspace.Reminders.Single().Id == reminder.State.Workspace.Reminders.Single().Id, "restart preserves note and reminder identity");
    Check(reopened.Read().ActiveAccount is null && reopened.Read().Workspace.Sessions.Sum(r => r.Duration.TotalMinutes) == 12, "Core recovery records only through checkpoint, excluding closed-app time");
    var twice = new WorkspaceService(new DevelopmentStore(root), () => now);
    Check(twice.Read().Workspace.Sessions.Sum(r => r.Duration.TotalMinutes) == 12, "restarting twice cannot double-record recovered time");
    File.WriteAllText(Path.Combine(root, "workspace.dev.json.pending"), "{incomplete");
    Check(new DevelopmentStore(root).Load()!.Notes.Single().Id == note.Id, "incomplete pending write cannot replace committed workspace");
    File.Copy(Path.Combine(root, "workspace.dev.json"), Path.Combine(root, "workspace.dev.json.bak"), true);
    File.WriteAllText(Path.Combine(root, "workspace.dev.json"), "{broken");
    Check(new DevelopmentStore(root).Load()!.Notes.Single().Id == note.Id, "corrupt primary recovers complete backup and preserves damaged file");
    File.WriteAllText(Path.Combine(root, "workspace.dev.json"), "{\"format\":99}");
    var unknown = new DevelopmentStore(root);
    try { unknown.Load(); throw new Exception("unknown format accepted"); } catch (InvalidOperationException) { }
    try { unknown.Save(twice.Read().Workspace); throw new Exception("unknown format overwritten"); } catch (InvalidOperationException) { }
    Check(File.ReadAllText(Path.Combine(root, "workspace.dev.json")) == "{\"format\":99}", "unknown format preserved and writes blocked");
    Check(!Send("unknown", new { }).Ok && !service.Execute(new(99, "bad", "read", default)).Ok, "unknown commands and bridge versions rejected");

    var workRoot = Path.Combine(root, "workday");
    now = new DateTime(2026, 11, 23, 10, 45, 0, DateTimeKind.Local);
    var workday = new WorkspaceService(new DevelopmentStore(workRoot), () => now);
    Reply WorkSend(string type, object payload) => workday.Execute(new(1, Guid.NewGuid().ToString(), type, JsonSerializer.SerializeToElement(payload, WorkspaceService.Json)));
    Reply Put(string account, int from, int to, WorkBlock? old = null, bool meeting = false, string treatment = "work") =>
        WorkSend("work.save", new { id = old?.Id, revision = old?.Revision ?? 0, day = "2026-11-23", account,
            start = from, end = to, description = "", meeting, treatment, remember = meeting });
    decimal Total() => workday.Read().Ledger!.Days.Sum(d => d.Minutes);
    decimal AccountCredit(string account) => workday.Read().Ledger!.Rows.Where(r => r.Account == account).Sum(r => r.CreditedMinutes);
    Check(Put("Acme", 540, 600).Ok && Put("Beacon", 570, 630).Ok && Total() == 90
        && AccountCredit("Acme") == 45 && AccountCredit("Beacon") == 45, "native union total and equal account credit preserve overlapping intervals");
    Check(Put("Acme", 570, 600).Ok && Total() == 90 && AccountCredit("Acme") == 45, "duplicate rows do not give one account extra weight");
    Check(Put("Northstar", 570, 630, meeting: true, treatment: "reservation").Ok && Total() == 90, "meeting reservations are excluded from credited time");
    var meeting = workday.Read().Workspace.Work!.Last();
    var linked = WorkSend("note.create", new { account = "Northstar" }).State.Workspace.Notes.Single();
    Check(WorkSend("work.link", new { id = meeting.Id, revision = meeting.Revision, noteId = linked.Id }).Ok, "linking a note uses a stable work record");
    meeting = workday.Read().Workspace.Work!.Single(b => b.Id == meeting.Id);
    Check(Put("Northstar", 570, 630, meeting, true).Ok && Total() == 90
        && AccountCredit("Acme") == 40 && AccountCredit("Beacon") == 25 && AccountCredit("Northstar") == 25,
        "counting a reservation shares elapsed time without double recording");
    meeting = workday.Read().Workspace.Work!.Single(b => b.Id == meeting.Id);
    Check(Put("Northstar", 570, 630, meeting).Ok && workday.Read().Workspace.Work!.Single(b => b.Id == meeting.Id).NoteIds.Single() == linked.Id,
        "meeting conversion keeps identity and note links");
    Check(!Put("Northstar", 570, 630, meeting).Ok, "stale work revisions cannot overwrite a newer block");
    WorkSend("note.save", new { id = linked.Id, revision = 0, title = "Call decisions", account = "Northstar", body = "Keep this writing through Undo." });
    Check(WorkSend("workspace.undo", new { }).Ok && workday.Read().Workspace.Notes.Single().Body.Contains("Keep this writing")
        && workday.Read().Workspace.Work!.Single(b => b.Id == meeting.Id).Meeting, "Undo restores work without reverting later note writing");
    Check(Put("Acme", 660, 690).Ok && Total() == 90, "future native work is saved without crediting unelapsed minutes");
    now = now.AddMinutes(27);
    Check(Total() == 102 && workday.Read().Ledger!.Rows.Last().ElapsedMinutes == 12, "planned work accrues from the service clock without reconfirmation");
    Check(!Put("", 540, 600).Ok && !Put("Acme", 600, 540).Ok, "native validation rejects missing destinations and reversed intervals");
    var acknowledged = File.ReadAllText(Path.Combine(workRoot, "workspace.dev.json"));
    File.WriteAllText(Path.Combine(workRoot, "simulate-save-failure"), "");
    Check(!Put("Cedar", 540, 600).Ok && File.ReadAllText(Path.Combine(workRoot, "workspace.dev.json")) == acknowledged,
        "failed manual entry changes neither memory nor the acknowledged ledger");
    File.Delete(Path.Combine(workRoot, "simulate-save-failure"));
    var moved = WorkSend("reminder.create", new { action = "Chase approval", account = "Acme", due = "2026-11-23T14:00:00+00:00" }).State.Workspace.Reminders.Single();
    Check(WorkSend("reminder.update", new { id = moved.Id, revision = 0, due = "2026-11-23T16:03:00+00:00" }).Ok
        && WorkSend("reminder.update", new { id = moved.Id, revision = 1, done = true }).Ok, "exact reminder moves and completion retain identity");
    var laterReminder = WorkSend("reminder.create", new { action = "Capture after completion", account = "Beacon", due = "2026-11-23T17:00:00+00:00" }).State.Workspace.Reminders.Last();
    Check(WorkSend("workspace.undo", new { }).Ok && !workday.Read().Workspace.Reminders.Single(r => r.Id == moved.Id).Done
        && workday.Read().Workspace.Reminders.Single(r => r.Id == moved.Id).Due.Hour == 16
        && workday.Read().Workspace.Reminders.Any(r => r.Id == laterReminder.Id), "Undo completion keeps the earlier move and later quick capture");
    var restart = new WorkspaceService(new DevelopmentStore(workRoot), () => now);
    Check(restart.Read().Workspace.Work!.Count == 5 && restart.Read().Workspace.Work!.Any(b => b.NoteIds.Contains(linked.Id))
        && restart.Read().Ledger!.Days.Sum(d => d.Minutes) == 102, "restart preserves manual blocks, links, reminders and reconciled credit");
    var export = restart.WeekText("2026-11-26");
    Check(export.StartsWith("Date\tAccount") && export.Contains("2026-11-23") && export.Contains("Credited minutes"),
        "weekly handoff uses the same native ledger with raw and credited minutes separate");
    var beforeLive = Total();
    WorkSend("timer.toggle", new { account = "Acme" }); now = now.AddMinutes(4);
    Check(Total() == beforeLive + 4, "a running timer overlapping planned work does not double-record minutes");
    WorkSend("timer.toggle", new { account = "Acme" });
    Check(Total() == beforeLive + 4 && workday.Read().Workspace.Sessions.Single().Duration.TotalMinutes == 4,
        "stopping Core preserves raw sessions and reconciled manual/live credit");
    var tiny = new Workspace(1, 0, [], [], [], null, null, [
        new(Guid.NewGuid(), 0, "2026-11-23", "Acme", 540, 541, "", false, "work", []),
        new(Guid.NewGuid(), 0, "2026-11-23", "Beacon", 540, 541, "", false, "work", []),
        new(Guid.NewGuid(), 0, "2026-11-23", "Northstar", 540, 541, "", false, "work", [])]);
    var tinyView = WorkLedger.Read(tiny, null, now);
    Check(tinyView.Rows.Sum(r => r.CreditedMinutes) == 1 && tinyView.Days.Single().Minutes == 1,
        "fractional account shares reconcile exactly at native decimal precision");
    var midnight = WorkLedger.Read(new(1, 0, [], [], [new("2026-11-22", "Acme", "23:50:00", "00:10:00", "20")], null, null), null, now);
    Check(midnight.Days.Count == 2 && midnight.Days.All(d => d.Minutes == 10)
        && midnight.Weeks.Count == 2 && !WorkLedger.WeekText(midnight, "2026-11-23").Contains("2026-11-22"),
        "cross-midnight Core recording splits cleanly at calendar and week boundaries");
    var legacyRoot = Path.Combine(root, "legacy-development"); Directory.CreateDirectory(legacyRoot);
    var legacyJson = System.Text.Json.Nodes.JsonNode.Parse(JsonSerializer.Serialize(twice.Read().Workspace, WorkspaceService.Json))!.AsObject();
    legacyJson.Remove("work"); legacyJson.Remove("meetingPreference");
    File.WriteAllText(Path.Combine(legacyRoot, "workspace.dev.json"), legacyJson.ToJsonString());
    var legacy = new WorkspaceService(new DevelopmentStore(legacyRoot), () => now);
    Check(legacy.Read().Workspace.Work!.Count == 0 && legacy.Read().Workspace.Notes.Single().Id == note.Id,
        "older development envelopes load without manual records and preserve original writing");
}
finally { Directory.Delete(root, true); }
