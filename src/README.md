# Windows development frame

The first production-frame slice joins the responsive Timesheets/Notes UI, direct capture, recoverable development storage and the pinned Core timer. W01 remains in progress; this is not a replacement for the installed BAT app.

## Run

On Windows, first run `./tools/native-notes.ps1 setup` to prepare the pinned SDK and authenticated private Core checkout. This uses existing authorised Git access. Then:

```powershell
./tools/windows-frame.ps1 build
./tools/windows-frame.ps1 check
./tools/windows-frame.ps1 run
```

The default data root is the separate local-app-data directory `BAT.Reset.Development`. For disposable review data, use `./tools/windows-frame.ps1 run -DataDirectory artifacts/frame-review`. Never point it at installed BAT data. The script verifies Core commit `361d0e32748be7c01e616d91176a844f805e8a08` and restores the locked WebView2 dependency.

`npm run test:frame` runs the complete UI flow with a simulated host; `windows-frame.ps1 check` runs the actual application/persistence/Core checks. Native UI evidence is recorded separately in the [frame report](../docs/experiments/windows-production-frame.md).

## Boundaries

- `Bat.Application`: commands, envelope/version validation, note revisions, snapshot acknowledgements and Core timing orchestration. It does not know about windows or the DOM.
- `Bat.Persistence`: atomic development snapshots, previous-complete backup recovery and unknown-format preservation. Its format is explicitly provisional under O07.
- `Bat.Windows`: direct WebView2, packaged local-origin assets, native windows/tray, capture shortcuts, single-workspace instance and lifecycle.
- `Bat.Ui`: responsive frame, Markdown writing, local recovery drafts, selection and view state. It receives authoritative clock values from C#.

The development editor started from the verified experiment and uses the existing vendored TOAST UI asset. It now has its own full-frame focus/interaction checks; experiments remain reproducible. No production database or legacy schema is opened or migrated.

## Review controls and recovery

The frame is borderless. Drag anywhere in the broad top strip to move it; resize the workspace using its edges. The Window menu offers keyboard movement, Expand / restore and Minimise to taskbar; Escape dismisses it and returns focus to the menu button. Minimise to pill changes the same window into BAT's compact gadget, and its expand-arrow button restores the workspace. The grip can also be focused and activated from the keyboard to enter Windows move mode. Quit remains visible in the main header and is tucked inside the pill Window menu, and is available from the tray or Ctrl+Shift+Q. Windows close commands use the same save/checkpoint gate. Every quit route flushes writing before exiting. The frame retains its taskbar entry during this validation stage.

Ctrl+Alt+N opens the full note editor; Ctrl+Alt+R opens an attached reminder drawer. From the workspace it stays over the current view without resizing; from the pill it expands below the clock. Bindings are provisional under O11, and registration conflicts produce a tray notice. A reminder needs short action text, optional account and an exact day/time. Type hours/minutes or adjust each with its wheel/arrow keys; crossing midnight changes the day. Closing the drawer or switching to Quick note retains its draft in the isolated profile, including after restart. The prominent clock shows service time including seconds; Timer reveals the existing Core recording controls independently. Recent-note rows reopen saved notes. F6 moves between writing and note title. Ctrl+K edits a source link. F9 cycles 1100/600/420 logical-pixel review widths.

Creating a file named `simulate-save-failure` inside the selected development data directory makes writes fail deliberately. The editor retains its draft, reports Not saved, and exposes Retry save. Remove only that marker and retry. Recovery drafts are scoped to this app's private WebView profile; acknowledged Markdown and metadata live in `workspace.dev.json`. Incomplete `.pending` files never replace a committed workspace. A corrupt primary is retained separately before a complete `.bak` is recovered. Unknown formats stop loading/writing and preserve files.

Active recording checkpoints every 15 seconds. On restart, the existing Core recovery method records only up to the last acknowledged checkpoint, then pauses and shows a notice. It does not infer hours while BAT was closed. This development recovery policy is not approval of O01's planned-work, pause/remainder or overlap proposals.

The 900×620 default is a review size. Choose a working day and zoom the shared Work/meeting timeline using its slider, plus/minus or Ctrl+wheel. Scroll horizontally for detail. Day and week totals come from C#, including default shared credit across manual and live recording. The original intervals remain visible separately from credited minutes.

Add time now saves an actual development record with an optional description. Edit preserves its ID and linked notes. Meeting exposes Count as work / Reservation until logged and an optional remembered choice. Future work accrues from the service clock without another confirmation; reservations remain uncredited. Repeat series, planned-work pause/remainder controls and native custom allocations remain deferred. The repeat option is disabled rather than generating incomplete series.

Link note searches titles and body text and offers a few recent matches. Open note and New note are explicit actions on a selected block; ordinary selection works with time. Notes provides a return link to that same work record. Meeting conversion retains those links. Writing still works independently and autosaves with revision/recovery protection.

Move on a reminder opens the exact existing hour/minute mover. Done retains the record and removes it from outstanding views. Undo last change restores the latest work/link/reminder edit during this process while preserving later note writing. Undo is not retained through restart. Capture drafts remain separate from moving an existing reminder.

Week shows account totals and chronological entries from the same native projection. Copy week writes tab-separated dates, accounts, descriptions, original intervals and credited minutes to the Windows clipboard for manual handoff. It excludes reservations and wholly future time. This is not a direct Float integration or a final agency rounding/category/project-mapping policy.

For populated review data, run `node tools/seed-frame-demo.cjs artifacts/my-frame-demo` and then `./tools/windows-frame.ps1 run -DataDirectory artifacts/my-frame-demo`. The seeder accepts only a new/empty artifacts folder, creates fictional notes/reminders and saved work records, and never replaces an existing workspace. The Sample workspace badge distinguishes it. No installed BAT data or Core session history is imported.

See the [development workday contract](../docs/decisions/0003-development-workday-records.md), [native evidence](../docs/experiments/windows-production-frame.md) and [implementation plan](../docs/implementation-plan.md). Production migration/storage, series lifecycle, desktop alerts, drag/resize, rich account/tag organisation, physical display and assistive-technology acceptance remain open.
