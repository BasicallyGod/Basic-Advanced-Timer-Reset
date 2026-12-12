# Windows production frame progress

Updated 12 December 2026. W01 status: **running development slice; acceptance gates remain open**. Relevant requirements: R01–R06, R10–R20, R28–R29, R33–R35. Open contracts: O03/O07/O09/O11/O13.

The complete Windows frame now hosts Timesheets and Notes together. A prominent reminder action opens a short action/account/exact-time form. Quick note opens the Markdown writing surface directly, without requiring a title, account or time block. The timeline remains the dashboard anchor, with meetings inside Work and a separate reminder track. Its work/meeting blocks are fictional layout examples; they are excluded from the Core ledger. Reminders precede recent notes and the folded Logged work list when the lower areas stack.

## Implemented boundaries

`Bat.Application` validates versioned commands, stable IDs and expected note revisions. It returns a saved snapshot only after persistence succeeds. The pinned Core engine owns live recording, elapsed values and stopped sessions. The UI receives these values rather than calculating credited hours. Creating, opening, filing and writing notes does not change the timer account or start.

`Bat.Persistence` writes a separate development JSON snapshot through a flushed pending file and atomic replacement, retaining the previous complete backup. An incomplete pending file is ignored on load. Corrupt primary data is preserved before backup recovery; unknown formats stop loading/writing. This is a disposable W01 format, not approval of the final Markdown/metadata or link schema under O07/O03.

The UI keeps an additional recovery draft in the isolated WebView profile, tracks acknowledgement/revision state and exposes Not saved plus Retry save after a failed write. Native Quit asks the UI to flush first, then checkpoints the clock; a failed save prevents quitting. The main header exposes Quit; in the pill it is inside the Window menu. Windows close commands use the same save/checkpoint path. Native shortcuts are provisional Ctrl+Alt+N/R and report registration conflicts.

Following the user's borderless direction, one native window/WebView now changes between the full workspace, compact clock pill and attached reminder drawer. The standard title bar/buttons are absent. The broad top strip uses [WebView2's native drag regions](https://learn.microsoft.com/en-us/dotnet/api/microsoft.web.webview2.core.corewebview2settings.isnonclientregionsupportenabled); the workspace edges retain native resizing. A Window menu provides keyboard movement, expand/restore and taskbar minimising. Minimise to pill preserves the workspace bounds; The expand-arrow action restores the workspace. The frame retains its taskbar entry during validation. Exact placement, styling and cross-monitor behaviour remain under O09/O11.

The pill prominently shows the actual service clock including seconds, a due count and independent reminder/Quick note actions. Timer reveals the existing Core recording controls without starting/stopping recording merely by showing them. Reminder creation is an attached short action/account/day/time surface with separate typed, wheel and arrow-key hour/minute controls. Calendar rollover changes the day. Closing the drawer or switching to the full note editor preserves its isolated-profile draft across restarts. Recent-note rows reopen saved documents. This implements creation only: the existing-reminder mover, Undo and real desktop alerts remain later-stage work.

The host maps packaged assets to a fixed local HTTPS origin, denies cross-origin folder access, rejects other navigation/popups and permission requests, and accepts messages only from the application document. A restrictive content policy blocks network requests and embedded frames. The bridge offers named operations; it does not expose arbitrary native script execution. WebView's profile and recovery data remain in the development root.

## Development recording recovery

Recording checkpoints every 15 seconds. On restart the existing Core `Recover` method records through the last acknowledged checkpoint, then pauses and surfaces a recovery notice. Closed-app time is not silently recorded. This is a conservative development recovery choice; missed-checkpoint handling and installed-app parity still need review before adoption. It does not settle O01 planned work, held remainders, resume or conflicts.

## Verification

The native Windows build succeeds with zero warnings and errors after a fresh dependency restore. Fourteen executable application/persistence checks cover stable note/reminder IDs, revision rejection, independent Core timing, failed-write rollback for notes and recording, exact checkpoint recovery, repeated restart without double counting, incomplete-write isolation, damaged-file recovery, unknown-format preservation and unsupported bridge commands/versions.

The complete-frame browser regression uses a simulated host and covers independent reminder/note capture, immediate body focus, account/body-phrase retrieval, source-link editing, failed-save draft retention/retry, same-ID reload and 600/420-pixel layouts without page overflow. Its borderless follow-up checks replacement commands, a single-row compact control bar, retained reminder drafts through closing/switching/reload, direct full-editor capture while the recording account remains unchanged, hour arrows and minute-wheel midnight rollover. This complements the existing editor regression; it does not substitute for native evidence.

Native inspection of the complete frame confirmed visible writing and an exposed editable document together, source address/caption typing with Enter Apply, 600/420 logical-pixel writing layouts, persisted note/reminder content and a deliberate save failure followed by Retry save. The initial full-frame capture exposed a real native-focus defect: a DOM caret appeared without Windows keyboard focus. The host now acknowledges an explicit focus handoff before opening the editor; immediate typing was repeated successfully. Native accessibility inspection sometimes reports a stale focused element, so the visible typed result and persisted file were checked as well.

The full frame reports DeviceDpi 120 (125%) on one 3840×2560 display with a 3840×2500 work area. Its initial client size is 1375×1000 physical pixels, corresponding to 1100×800 logical pixels. After an explicit compact-window geometry/lifecycle correction, the native pill exposed Open, Reminder and Quick note buttons; clicking Open restored the main frame. Diagnostics confirmed that only the selected surface remained visible and that the pill lay within the monitor work area. This is one-monitor lifecycle evidence, not mixed-monitor validation.

22 November follow-up: the main window's × and the pill's visible Quit button were each exercised in the updated native build, and both processes exited with code 0. The complete-frame browser check verifies that a failed note save produces a negative quit acknowledgement and retains the draft; retrying Quit after storage recovers saves the writing before acknowledging exit. Header controls also remain usable in the 420/600-pixel regression layouts.

1 December borderless follow-up: native screenshots confirm that the standard caption/buttons are absent. Expand/restore returns to the original workspace size; dragging the right edge changed the logical width from 1100 to 1000. An initial message-based grip did not move reliably during injected dragging and was replaced with native WebView2 drag regions. The repeated grip drag moved the screen origin from (480, 480) to (571, 530) without changing size. At DeviceDpi 120, the compact pill and optional recording row fit, and the reminder drawer remains attached within the same window. The hour wheel changed 14 to 15 and the minute wheel 22 to 23. The draft survived quitting/restarting and switching directly to a full note. Typed writing was visible and saved with the same active Acme recording start/account in the persisted development snapshot. The integrated main Quit was exercised before rebuilding. These are one-monitor native checks, not a full keyboard or screen-reader assessment.

The saved reminder's exact 15:23 time and stable ID were present after another process restart, alongside the note and stopped Core session. Taskbar minimise was confirmed by the native automation surface reporting the window as minimised; activation restored the same visible writing. Window → Move entered native move mode; Right moved the origin from (64, 64) to (78, 64), with Enter ending the move. Opening a reminder from the workspace now changes to the compact drawer and closing it restores the prior workspace instead of inserting the form above the timeline. In the checked display, drawer diagnostics reported 525×681 physical pixels, borderless and within the work area. Minimum sizes are DPI-scaled; final physical 1080p/mixed-DPI coverage is still outstanding.

Alt+F4 exited the borderless process with code 0 through the shared quit handler. Full keyboard traversal, assistive-technology use and interrupted-save close routes still require the broader W01 acceptance run; successful individual window actions do not complete that gate.

## Keyboard and accessibility validation follow-up, 1 December

The follow-up uses another disposable development workspace, separate from the earlier review data and the installed application. The available environment still reports one 3840×2560 display with a 3840×2500 work area at DeviceDpi 120. No display configuration was changed and no second monitor was simulated as proof of mixed-DPI behaviour.

| Check | Result and limits |
| --- | --- |
| Frame keyboard regression | Passed with a simulated host: Enter opens Quick note; F6 leaves the editor for its title and returns; Tab reaches account and window-menu actions; keyboard close returns focus from the reminder drawer. Escape dismisses the Window menu and restores summary focus. |
| Competing capture requests | A real focus-order defect was reproduced in the browser check: a late reminder-focus reply could reopen its drawer over a newer note request. Request sequencing now ignores that stale reply. The regression also verifies that the reminder draft survives. Native repetition of this fix remains outstanding. |
| Editor and save/recovery checks | The production editor component passes list amendment, source-link editing, formatting Undo, selection/F6 restoration and immediate capture. All 14 application/persistence/Core checks pass, including failed-write rollback and checkpoint recovery. These are separate from native UI input. |
| Native build | Updated Windows frame builds with zero warnings and errors. No new package or production storage format was introduced. |
| Native capture with Narrator running | Ctrl+Alt+N opened the full editor; a caret and the named editable document were exposed. This alone does not prove spoken announcements or reliable screen-reader writing. |
| Narrator reading | Attempted with installed Narrator 10.0.26100.9949. Narrator and its command window started, but capturing Narrator's accessibility tree stalled; later BAT activation reported `failed to activate captured window`. Screenshot-only capture of the command window succeeded, but automated close input did not close it. Speech recap/output and the reading/writing scenario remain **unverified**, not passed or attributed to a BAT defect. A manual Narrator-close step was requested. |
| Native quit during failed save | Prepared the isolated failure marker, but desktop input became blocked before writing or attempting Quit. The unused marker was removed. Existing mocked-host quit/failure and service rollback checks pass; this new native exercise remains **not run**. |
| Physical 1080p / mixed DPI | **Unavailable in this environment.** Existing compact logical-width checks and 125% screenshots are useful evidence but do not replace these display tests. |

The other keyboard defect found in this run was Window-menu Escape dismissal. Both fixes are covered by the expanded frame regression. The run has not completed W01 or its screen-reader gate. Narrator cleanup and the remaining native input checks need to resume once desktop control is available.

## Resumed native validation, 12 December

The repository was clean at `a03b6b2` on resumption. Narrator, Narrator Home and Task Manager were no longer running; Narrator was not restarted. The resumed checks used fresh disposable development data. The exposed display configuration remains a single 3840×2560 screen, a 3840×2500 work area and DeviceDpi 120.

| Check | Native result |
| --- | --- |
| Failed-save Alt+F4 | Saved a baseline note, enabled the isolated failure marker, then typed another sentence. Alt+F4 kept the process open, showed Not saved and Retry save, and retained the full visible draft. The acknowledged file still held only the baseline at revision 1. |
| Failed-save pill Quit | Opened the attached reminder while that note remained unsaved and used its visible Quit. The process stayed open. The first run exposed a layout defect: the full workspace returned with its drawer expanded above the editor. |
| Corrected recovery layout | Full-workspace restoration now stows the reminder drawer and saves its draft. Repeated the failure in the rebuilt native frame: pill Quit returned directly to the visible unsaved editor and Retry save, without the drawer above it. |
| Save and restart | Removed the failure marker and chose Retry save. The complete note was acknowledged under the same ID at revision 2, then reopened after process restart. The corrected-build repeat saved another recovery sentence under the same ID at revision 3. The failure marker is absent. |
| Independent reminder draft | Typed a separate reminder action during failed-save recovery. Reopening capture after the corrected return to the editor showed the same reminder text; closing it returned to the selected note. No reminder was committed by this draft check. |
| Keyboard and narrow writing | F6 visibly moved from the editor to its title and back before further typing. The F9 600/420 review presets kept writing and window controls available; the smallest preset tucked the library away. Captured whole-window widths were 613 and 433 logical pixels, including the frame. Window-menu Escape dismissed the native-hosted menu and visibly restored focus to its button. These are single-display checks, not physical 1080p/mixed-DPI evidence. |

The focus regression also identified why the reminder return target must be captured at the initiating action, before waiting for the Windows focus reply. That target is now passed explicitly into the drawer. The browser regression covers keyboard return, full-workspace restoration through both its BAT button and native mode event, and preservation/reopening of the reminder draft. It waits for the existing link-dialog focus restoration rather than assuming that callback has already completed.

The updated native build has zero warnings/errors. The expanded frame regression and all 14 application/persistence/Core checks pass. The final build remains open for review with acknowledged test writing and no fault-injection marker. These results complete the previously blocked native failed-save exercise; they do not establish screen-reader acceptance or production readiness.

## Quieter desktop and meeting-entry preview, 12 December

User feedback identified duplicated top controls, a small drag target, excessive card framing/padding and too much explanatory text. The revised frame uses one compact toolbar below a 30-pixel draggable strip. The timeline shares one Work track for ordinary blocks and meetings, packing only overlapping intervals into extra rows. Reminders retain their own aligned track and bounded list. Recent notes are compact document rows; Logged work is folded away. The development default is 900×620, not an accepted minimum size.

Zoom replaces Morning/Afternoon/Full day buttons. The slider, plus/minus and Ctrl+wheel change scale around the visible time anchor; horizontal scrolling moves through the day. Selection survives zoom, and whole-day bounds include late reminder times. Animated zoom/pan continuity remains final interaction work.

Add time is labelled **Timeline preview only**. Meeting reveals Count as work / Reservation until logged, Remember my choice and sample Weekly repeat. Both treatments and the optional reversible default are confirmed product direction. In this slice, placed blocks exist only in memory, the preference lives in the isolated WebView profile, and repeat is only a marker on one example. No authoritative session, credited allocation, future occurrence or production schema is created. W02/O08 must implement those contracts.

| Evidence | Result and limits |
| --- | --- |
| Mocked-host frame | Passes independent capture, failure/retry, restart identity, save-gated Quit, drawer recovery, keyboard routes and competing capture. New checks cover shared meetings, selection through zoom, explicit/reversible remembered treatment, recurrence resetting, late reminder bounds and 1100/600/420 layouts. |
| Editor focus | The regression exposed vendor focus queuing a delayed refocus after F6, stealing a subsequent Tab into the Window menu. The wrapper now focuses the editable DOM synchronously. Production editor component checks pass list/link editing, formatting Undo, selection/F6 and immediate capture. |
| Native layout and dragging | The 900×620 frame paints correctly. Dragging from blank space in the middle of the top strip moved its screen origin from (160,160) to (310,249). Native 600/420 review presets captured widths 613/433 including the frame; one toolbar, Quit, stacked reminders and compact note writing remained available. |
| Native meeting preview | Placed a reservation example in Work, reopened Add time, ticked Meeting and saw Reservation plus Remember my choice retained; Repeat reset to Does not repeat. This proves hosted interaction, not ledger/recurrence semantics. |
| Build and service checks | Windows build has zero warnings/errors. All 14 application/persistence/Core checks pass. No accounting service or development snapshot schema changed. |

The updated build uses the same disposable validation workspace and retains its acknowledged test note. These checks remain on one 125% display. Full assistive-technology, physical 1080p/mixed-DPI and authenticated native CI gates are unchanged. The new layout still needs user review.

## Desktop character and writing refinement, 12 December

The user endorsed zoom and meeting entry but found the first compact layout sterile, the writing area bounded, and shrinking the dashboard for reminder capture disorienting. Time-block descriptions are now optional. A prominent ticking service clock returns to workspace and pill; active recording is labelled separately and the clock alone never starts tracking. The pill uses an expand icon to restore the workspace and exposes Quit through its Window menu rather than beside capture actions.

Reminder capture now remains attached over the current full workspace without changing its dimensions. Capture from the pill still expands below the clock. Closing or switching preserves its independent draft. The same save-gated quit and capture sequencing remain in place.

Notes now has a title and account chip above a continuous writing surface. It fills the available height and scrolls within the writing pane, including narrow windows and long notes. The empty grey prompt disappears on focus and never enters Markdown. Aa reveals formatting tools floating near the bottom of that pane, over the page. Header controls remain available while content scrolls. Dashboard reminder and note areas use the available height with bounded scrolling; the timeline retains zoom and shared meeting rows.

A new explicit seeder creates five fictional agency notes and eight reminders in a new/empty artifacts directory. Existing workspaces are refused. The native frame labels that data Sample workspace; twelve timeline blocks remain fictional presentation examples. No Core sessions are seeded or created by preview placement. The populated review data is isolated from both the earlier validation workspace and installed BAT data.

Validation: the expanded mocked-host frame regression passes optional-description entry, full-workspace reminder geometry, pill-menu Quit, seconds display, editor hint/content separation, floating tools, long-note scrolling and compact widths, alongside the existing recovery/capture checks. Production editor component checks and all 14 application/persistence/Core checks pass. The Windows build has zero warnings/errors. Native review confirmed the populated 900×620 dashboard, unchanged dimensions during reminder capture, the 420×129 clock pill and menu access. Native Notes rendered the seeded quotation/list/link on a continuous page. Aa exposed the floating bottom bar; the 600/420 review presets kept its controls within the writing pane. Compact logical widths do not replace physical 1080p/mixed-DPI or assistive-technology acceptance. Browser screenshots remain local ignored review artifacts.

These are visual/interaction refinements under specification 1.27, not completion of W01 or authoritative manual accounting, recurrence, desktop alert delivery or production storage.

## Remaining acceptance work

- Real screen-reader reading/writing, full clipboard/IME/keyboard coverage, renderer failure/reload and long-document performance.
- Physical 1080p work-area fit and mixed-DPI movement; compact logical widths alone do not establish these.
- Native CI with authorised private Core access. The workflow builds/checks this frame when its existing private-Core gate is enabled; a skipped job is not native CI evidence.
- Review final document/metadata/recovery contracts before production storage. Older revision-mismatched local drafts are preserved but currently only reported, rather than offered through a complete conflict/recovery interface.
- Finish window placement, pill styling, single-instance activation, capture defaults and shortcut decisions under O09/O11. A second launch currently reports the existing workspace instead of activating it.
- Complete the remaining W01 interaction demonstration in the final build and review its visual direction with the user. Extend the individual window-menu/taskbar/close checks to full keyboard traversal, interrupted saves and display changes. Later Add time/direct manipulation, existing-reminder wheel mover, desktop alerts, Notes organisation/relationships, migration and handoff stages remain in the implementation plan.

See [build and recovery instructions](../../src/README.md) and the [implementation plan](../implementation-plan.md). No installed BAT data has been read or migrated by this frame.
