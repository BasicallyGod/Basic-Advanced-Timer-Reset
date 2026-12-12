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

The 900×620 default is a review size. Zoom the shared Work/meeting timeline using its slider, plus/minus buttons or Ctrl+wheel, then scroll horizontally. Reminders remain a separate track and bounded list. Actual Core sessions appear under the folded Logged work list.

Time-block descriptions are optional. Notes uses a full-height writing page; its empty hint disappears on focus and is not saved. Aa toggles floating formatting controls at the bottom of the writing pane. The header remains available while documents or dashboard content scroll within their areas.

For populated review data, run `node tools/seed-frame-demo.cjs artifacts/my-frame-demo` and then `./tools/windows-frame.ps1 run -DataDirectory artifacts/my-frame-demo`. The seeder accepts only a new/empty folder under `artifacts/`, creates five fictional notes and eight reminders, and never replaces an existing workspace. A Sample workspace badge distinguishes it. Twelve timeline examples remain presentation-only and no recorded sessions are seeded.

Add time is explicitly a **Timeline preview only** interaction. Meeting reveals Count as work / Reservation until logged, optional Remember my choice and a sample Weekly repeat. Placed examples are in memory and disappear after reload; weekly occurrence generation, credited totals and persisted manual time are not implemented. Only the chosen default is kept in this isolated WebView profile; uncheck Remember my choice and place a meeting to clear it. No authoritative session is created by this preview. Manual entry/editing, planned accounting, reminder completion/rescheduling/desktop alerts, note relationships/tags, migration and exports remain later stages. Exact wheel/typed time adjustment is now available for native reminder creation; the accepted existing-reminder mover and its Undo remain later work. See the [implementation plan](../docs/implementation-plan.md) for acceptance gates.
