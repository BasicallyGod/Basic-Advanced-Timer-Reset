# Saved development workday and handoff

12 December 2026. Applies to the isolated Windows development store. Relevant requirements: R01/R02/R06–R10/R25/R31/R34; open production contracts O01/O02/O03/O07/O08/O10 remain explicit.

## Decision

Use one `WorkBlock` record for ordinary manual time and meetings. Its stable ID, revision, local calendar day, account, interval, optional short description, meeting flag, counting treatment and note IDs survive editing and conversion. Meeting reservations contribute no credited time; switching to Count as work uses that same record. No recurring occurrences are generated. The disabled repeat option does not pretend to implement series scheduling.

The C# application service validates and saves commands before returning an acknowledged snapshot. Its ledger projection counts the union of elapsed intervals, sharing each interval equally between distinct accounts. Duplicate rows for one account do not give it extra weight. Residual decimal precision is assigned deterministically so row/account credits reconcile to the day total. Original intervals stay intact. The default rules are confirmed; native custom allocation controls, planned-work pause/remainder semantics and external rounding remain separate work.

Existing development Core recording and recovery stay intact. Core sessions are read-only in this slice. The projection includes their credited spans and any currently running development timer when reconciling manual/live overlaps. This is not an importer for legacy sessions with away-time adjustments or a changed workday boundary; representative legacy-data reconciliation remains a migration gate.

## Persistence and recovery

The provisional format-1 JSON envelope accepts an optional work list and remembered meeting treatment. Existing development snapshots without those fields load with no manual work and keep their notes, reminders and Core sessions. Unknown envelope formats are still preserved and blocked. Link IDs and work records are validated on load. No installed BAT database or shared Core/Storage schema is changed.

Work/link/reminder edits use expected revisions. A failed write changes neither acknowledged state nor the last complete file. Reminder completion retains the record and hides it from outstanding views. Move and completion preserve identity and content. One level of Undo is available during the current process; Undo restores only the affected work collection or individual reminder, retains later writing and Core checkpoints, and advances record revisions. It does not survive restart or serve as a production history model.

Links are explicit references to existing note IDs. Creating writing remains independent of time entry. Linking, meeting conversion, restart and navigation from Notes address the same block; no duplicate document or work record is created. Destructive deletion, archive and general link lifecycle contracts are not introduced by this slice.

## Weekly handoff

The weekly table uses C# day/account/row credit from the same projection as the timeline. Copy week asks the native host to generate tab-separated text from that service, rather than accepting client-calculated hours. Columns distinguish entered interval minutes from credited minutes. Reservations and wholly future work are excluded from copying; partially elapsed work carries its current credit. The copy precision is six decimal minutes for this development comparison, not an agency rounding policy. Clipboard failures offer a retry without changing records. No external timesheet service is contacted.

Project/code mapping, activity-category management, budgets, transfer tracking, production exports and direct Float integration remain outside this initial handoff. Physical display, assistive-technology, renderer-failure and authenticated native-CI gates still apply before daily-use adoption.
