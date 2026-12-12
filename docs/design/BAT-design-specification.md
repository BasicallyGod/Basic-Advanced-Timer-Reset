# Basic’s Advanced Timer Design Specification

**Version 1.30 · 12 December 2026 · Working specification**

BAT combines dependable time recording and timesheet review with a capable, searchable notes library. Accounts and reminders connect those workflows. Each workspace must remain useful independently, and the shared working-day timeline must keep recorded work and outstanding reminders understandable together.

The governing experience is **unobtrusive while the user is working elsewhere, immediate and clear when they need BAT**. Design for a PR professional capturing thoughts during calls, entering work retrospectively, planning the next task and transferring a week’s records into an agency timesheet.

This specification is the central reference for product design, prototypes and implementation. It incorporates the original reset brief and the subsequent design discussion. Where they differ, the current requirements below govern. Original sources and prototypes remain references; a prototype’s implementation shortcut does not establish product policy.

## 1 How to use this specification

| Status | Meaning |
| --- | --- |
| Confirmed | A product requirement or direction established in the brief or subsequent user feedback. |
| Accepted interaction | Behaviour the user has tried and endorsed. Styling, placement and implementation details may still be open. |
| Proposal | A specific way to meet a requirement that still needs a prototype or decision. |
| Open | A choice that must be resolved before dependent behaviour is implemented. |

“Confirmed” describes design intent, not native implementation or release readiness. The HTML prototypes use sample data and a simulated clock. Native Windows behaviour, durable storage, notification delivery and migration need their own verification.

Use the requirement IDs when reviewing changes. Check the open decisions before choosing a data model or changing time calculations. Record a resolved choice here rather than allowing different prototypes to accumulate incompatible assumptions.

### Consolidated specification lineage

This revision combines the Windows design history through 1.28 with the prototype branch's separately numbered 1.13–1.15 history. The [prototype specification at 1.15](prototype-spec-history-1.15.md) is retained as a historical reference. This document alone governs current intent; the two histories did not represent a product reset or a rollback of the native work.

| Prototype reference | Current governing requirement or decision |
| --- | --- |
| R36 — compact desktop tool | R27/R28/R29 |
| R37 — broad draggable area | R03/R29 |
| R38 — meeting as a work block | R01/R02/R06/R08/R10; O08 for series lifecycle |
| R39 — live pill and deliberate Quit | R03/R04; O09/O11 for final arrangement |
| R40 — shared time and preserved note links | R01/R02/R10/R31; O01/O02 for final override/rounding controls |
| O14 — meeting accounting and recurrence | Confirmed per-block treatment; O01/O08 retain implementation details |
| O15 — zoom gestures | R10; O09 for native limits and motion |
| O16 — pill/capture arrangement | R03/R05/R29; O09/O11 |

The prototype's custom percentage control, including its all-zero equal-split fallback, remains an experiment under O01/O02. Native default credit must reconcile the union of elapsed intervals and equal shares between distinct accounts. Browser calculations never become authoritative merely by being merged.

## 2 Product principles

| ID | Confirmed principle |
| --- | --- |
| P01 | Timesheets and Notes each support a complete, independent workflow. Time entry can be completed without opening Notes; a note can be written and retrieved without creating recorded time. |
| P02 | Connections save effort. Shared context, note links and reminders are optional references to existing records, with consistent updates wherever those records appear. |
| P03 | Capture precedes organisation. Quick note opens ready to type; naming, context, tags, reminders and time-block links can follow later. |
| P04 | The horizontal timeline remains the shared view of the working day. Time blocks and reminder times remain connected to it as the interface becomes quieter. |
| P05 | Recorded hours, descriptions and recall are trusted foundations. Preserve that trust through clear semantics, reversible edits and reconciled totals. |
| P06 | Show a scannable overview and reveal detail through selection. Preserve persistent awareness of outstanding reminders through a bounded list and accurate counts. |
| P07 | Give the active task usable space. Resizing, opening a note and returning from an edit preserve context, selection and drafts. |
| P08 | Keep work organisation adaptable to an agency. Reusable activity labels, project structures and external-code mappings must accommodate the user’s system. |

### Working pattern and equipment

The user estimates that roughly 60 percent of their time blocks are entered retrospectively and 40 percent are placed ahead. They rarely use live recording personally, but want to retain it for users who do. Treat this as evidence for a strong manual workflow, rather than a fixed usage ratio for every user.

The working setup includes a laptop around 2560 × 1440 and two 1080p monitors. A useful compact layout must allow BAT and Float, or a comparable timesheet, to sit beside each other. Include a 1080p screen at 125 percent scaling in native validation.

## 3 Records and their responsibilities

These are logical responsibilities. Final storage structures and relationships remain subject to the open decisions in Section 13.

| Record | Responsibility | Effect on recorded hours |
| --- | --- | --- |
| Work destination | Identifies the account, project, prospect or internal code that work belongs to. May map to an external timesheet code. | Attribution only. |
| Recorded time block | Stores the work interval, destination, short description and activity category where used. | Contributes once to recorded totals. |
| Work placed ahead | Commits intended work over a future interval; BAT assumes it was worked as that time passes unless the user changes it. | Elapsed time becomes recorded automatically, without a second confirmation. Pause and allocation-override mechanics remain in O01. |
| Meeting | An attribute of a time block, carrying meeting context and optional repeat settings within Work. | Choose Count as work or Reservation until logged. Count as work follows normal elapsed recording; a reservation contributes nothing until explicitly logged. |
| Note | A durable document with a title, Markdown content and optional organising context. | Writing or opening it adds no recorded time. |
| Reminder | Brings an action back at a chosen date and time. Can carry its own details and optionally reference a note. | Moving or completing it adds no recorded time. |
| Tag or collection | Provides optional ways to organise and retrieve notes. | None. |
| Link | Connects existing notes, work records or reminders without making another copy of their content. | None by itself. |

**R01 — Keep relationships explicit.** Linking a note to a block preserves the block’s start, end, destination, category and short description. Editing a reminder’s timing preserves its text, details and note association. Account/project assignment and personal tags have separate purposes.

**R02 — Preserve identity.** The reminder list, timeline marker and note reference address the same reminder. Reopening a note from search, a block, a reminder or its originating meeting opens the same document. Define link behaviour through renames, moves and deletion before choosing the final schema.

The early one-reminder-per-note prototype is a temporary simplification. It is not a product restriction on a note containing several actionable items. Final link cardinalities are part of O03.

## 4 Desktop presence and entry points

**R03 — Keep the pill compact.** Provide clear, distinct access to creating a reminder, Quick note, Add time and the reminder queue. Retain a useful outstanding-reminder count. Creating a reminder must be directly reachable without opening Notes first. Keep the bat identity and product character; use display effects selectively for short readouts and readable type for controls and content. Final placement and prominence are subject to O11.

Remove the standard Windows title bar and its minimise, maximise and close buttons. Integrate necessary window actions into BAT: keep deliberate Quit discoverable without placing an easy accidental-exit target among routine capture actions, provide movement and resizing, and keep expand/restore and taskbar minimising reachable. The 12 December review supersedes the earlier requirement for a directly exposed workspace Quit button; final placement remains O09/O11 work. Minimise to pill explicitly keeps BAT running. All quit routes, including the Windows close command, save pending note edits and the recording checkpoint before exiting. A failed save keeps BAT open with the draft and a retry path, rather than silently discarding writing. The borderless direction is confirmed.

**R04 — Support manual and live workflows.** Manual time entry is a primary action. Live recording, pause/resume, account switching and break handling remain accessible. The pill can foreground active tracking controls when recording is in use; it should accommodate someone who rarely uses the account scroller or play controls.

**R05 — Capture from the current task.** A desktop shortcut should open Quick note from another application or monitor, including while tracking time. The complete writing surface must be available immediately. A second create-then-open step must not be required to reach the Markdown editor.

### Quick reminder and quick note entry points

The user expects quick reminder capture to be substantially more frequent than quick note capture. Use that as a prioritisation assumption to test. Reminder creation needs prominent, direct access, while urgent note-taking must still open ready to write without passing through reminder scheduling. A user must not become trapped in the other capture process. Preserve typed content if they explicitly change their intended capture type.

This is an unresolved entry-point and discoverability issue, distinct from the unified Add time rule. Past or future is a property of a work interval; choosing a reminder or a note expresses a different capture intention. Account or meeting context can prefill relevant information while leaving the kind of capture clear. Merely mentioning a date, being in a meeting or using one capture type last must not silently switch the other action into it.

**Smallest proposal to test:** expose separate, clearly labelled reminder and note actions, with reminder capture more prominent and distinct global shortcuts for each. Design quick reminders around short action text, an account and precise timing, carrying clear account context when available and making it quick to change. Quick note opens the full editor directly. Creating a reminder does not require creating a full note. Substantial writing belongs in a note with an explicit reminder action or link. Test the compact pill arrangement, account-assignment defaults and discoverability before fixing labels, shortcut bindings or contextual defaults under O11.

Opening BAT, Notes, a reminder or an editing surface must not inadvertently start, stop or reassign live recording. Reminder capture from the full workspace stays there at its current size, attached to the existing view; only capture from the pill expands the pill. Closing capture preserves the prior context and draft. Remember the last workspace and its useful context.

The clock or active timer must remain a prominent live presence in both workspace and pill. Restore the original sense of an active desktop gadget; exact styling, display options and shortcut bindings remain design choices. Browser demonstrations do not establish global Windows shortcut behaviour.

### Native walkthrough: interaction and desktop composition

The [12 December walkthrough](reviews/2026-12-12-native-walkthrough.md) finds the underlying timeline, reminders and Notes promising, but the header, pill and their action hierarchy remain unaccepted. Revisit the isolated top-right clock, unnecessary BAT wordmark and ordering of capture/recording/window actions together. A due indicator must visibly communicate outstanding reminders and open the queue; an inert count does not meet R03/R11/R15. Preserve the live sense of the clock without treating its current position or surrounding header space as accepted.

Review a coherent workspace/pill composition before major layout implementation. Keep Time/Notes navigation understandable, frequent reminder capture direct and Quick note independent. Make optional recording secondary to manual work. Separate occasional window/quit actions from capture. The pill must be compact and useful rather than a reduced toolbar. Exact groupings, labels, sizes and clock placement remain proposals under O09/O11.

### Store-use observations and proposals to explore

Feedback from continued use of the Store version on 24 November reinforces fast reminders as a core purpose and suggests the following refinements. These are design inputs for comparison, not approval of a new layout or timer behaviour.

- **Inviting dashboard:** explore the timeline dashboard without a permanent account column, a cleaner bounded reminders area and useful visual previews of recent notes. Keep account identification, filtering and assignment available where needed; this proposal concerns the Timesheets landing page, not removal of account organisation from Notes. Recent-note previews should help someone recognise and reopen real content. A user who does not use Notes must still have a complete, useful dashboard.
- **Clock and optional timer:** explore a current-time clock alongside an optional elapsed recording display. The user values visible awareness of passing time and a prompt to log it, while finding the existing timer controls clunky. Do not assume that displaying a clock starts recording, or that elapsed time is automatically attributed to an account. Retain live tracking for users who want it, but revisit its controls and compare clock-only versus clock-plus-timer presentation before choosing a default.
- **Attached pill surfaces:** explore drawers or anchored extensions in place of the old pill's many detached popups. The intended character is a desktop gadget that expands and adapts to the task. Preserve draft content, exact time entry, focus return, monitor work-area fit and keyboard access as it expands or contracts. Keep urgent reminder capture short; larger writing can still use the full Notes surface. This is not a requirement to put every workflow inside the pill or to animate every transition; respect reduced motion.
- **Precise reminder capture:** reaffirm direct access to a short reminder, account and specific time. Attaching capture to the pill must preserve its speed and precision, including the accepted hour/minute adjustment interaction. Opening Notes or the full dashboard must not become a prerequisite.

**Smallest comparison to prototype:** a timeline-led landing page with a few recognisable recent-note previews and no permanent account column; a pill showing a clock with optional recording controls; and one attached reminder drawer. Compare these in a narrow work area and while another application has focus. Test capture, cancellation, switching to Quick note and return to the compact pill without lost drafts or a new mandatory setup step. Final controls, animation and attachment behaviour remain O09/O11 work.

The `bat-gadget.html` browser comparison now joins those surfaces. BAT tucks away/restores the workspace; Reminder expands an attached action/account/day/time drawer; the timer icon reveals optional recording controls. Cancel and switching to Quick note retain the reminder draft. Saving a reminder updates the same queue/marker records without creating a note. Recent-note cards reopen existing documents, including newly captured writing. Hour/minute wheel and arrow keys, direct typing, midnight rollover, draft restoration, reduced motion and 320–1024 pixel layouts have browser checks. The clock is fictional and fixed, and the elapsed recording display is a presentation simulation. Native attachment, monitor placement, global focus and actual recording integration remain gates; this comparison does not accept the final pill or dashboard design.

The Windows development frame now explores the same connection using one WebView and one borderless native window. It changes size between workspace, pill and attached reminder drawer, retaining the editor and capture draft. Its clock and optional recording controls use the existing C# service; short reminder records and full notes remain separate. A Window menu supplies move, expand/restore and taskbar minimising, with a visible workspace Quit and a pill-menu Quit action to reduce accidental exits. See the [native evidence and remaining limits](../experiments/windows-production-frame.md). This remains W01 development evidence; desktop alerts, production storage, final styling and the remaining display/accessibility gates are not implied.

The keyboard follow-up found and corrected two implementation defects: a delayed reminder-focus reply could reopen its drawer after a newer Quick note request, and Escape did not dismiss the Window menu. The browser regression now checks competing capture requests, editor/shell F6 handoff and keyboard menu/drawer focus return. These uphold R03/R05/R29 rather than settling new capture policy. The attempted Narrator run and the single available display do not close the screen-reader or mixed-DPI gates; their exact limits are in the evidence report.

The resumed native checks on 12 December verified failed-save quit protection, Retry save, stable note identity after restart, F6 handoff and narrow-layout menu dismissal. Returning to the full workspace now stows an open reminder drawer while preserving its draft, including when a failed Quit restores the unsaved editor. Reminder focus return uses the initiating control captured before the asynchronous Windows focus handoff. These corrections preserve R03/R05/R29/R34; they do not close the remaining screen-reader, physical-display or native-CI gates.

### Consolidated native development workday

The Windows development build now saves manual time and meetings as one revisioned WorkBlock type. The C# service supplies default union credit, equal shares between distinct accounts, automatically elapsed future work and the same projected totals for day/week review. Short descriptions stay optional. Reservation-to-work and meeting-to-ordinary conversion retain ID and note links. Searchable linking and Notes return links address that same record. Reminder Move/Done and one level of process-local Undo preserve identities; later writing is not reverted by time/reminder Undo. Weekly clipboard handoff distinguishes interval and credited minutes and excludes wholly future work and reservations.

These are isolated development-store operations under the [record contract](../decisions/0003-development-workday-records.md), not a production schema/migration approval. Older development envelopes load without manual work. Native custom allocation controls, series generation/editing, planned pause/remainder, direct manipulation, desktop alerts, agency mappings and the remaining W01 acceptance gates stay open. The earlier layout-preview evidence below is historical and does not describe the current native save path.

## 5 Time entry and timeline interaction

**R06 — Make both manual directions quick.** Support “I spent 25 minutes on this account” and “I intend to spend the next half hour on this project.” Keep start, end or duration easy to set accurately. Give a clear preview of the resulting interval and destination.

Double-clicking empty work-timeline space opens the same Add time form with the clicked day/time prefilled. It does not commit work immediately. Keep the explicit Add time action and keyboard route; this gesture is an additional shortcut. Initial duration, snapping, overlapping hit targets and touch equivalents remain details to test.

Use one Add time form. Infer past, current or future behaviour from the entered interval and the current clock; do not require a Past work/Ahead toggle or any other time-entry mode selection. Editing the interval across the current time updates its preview and accounting behaviour within the same form.

Adding work ahead is the user's commitment to record it as time passes. Do not ask for a second confirmation after the interval. Allow correction afterwards through the normal time-editing controls.

**R07 — Keep the timesheet description optional, short and independent.** A user can place a block with only its account and interval. Missing descriptions must not prevent saving; review can offer a non-blocking way to add one later. Typical entries include Press office, Client call, Media engagement, Strategy or an agency-specific label. Offer reusable activity categories without prescribing a fixed taxonomy. A longer call note is optional supporting material, and its content must not replace the short description automatically.

**R08 — Select a block to work with its time.** A normal click selects a block and exposes its time, destination, description and relevant actions. Add note, Link note and Open note are explicit actions. Selecting a block must not automatically create or open a full note.

Double-clicking a block opens its existing time editor. Retain the useful selected context, including interval/credited time and Edit/Link note/New note actions, but give it a visibly attached place in the timeline composition rather than a loose row floating in blank space. Exact inspector placement needs review; no new content duplication is implied.

**R09 — Build direct manipulation into the application.** Dragging should be the primary way to move blocks; dragging their edges should adjust start or end. Retain precise editing controls and keyboard access. Show the proposed landing time and snapping, and make edits reversible. Preserve useful existing add, move, resize, merge, delete, select and undo behaviours when replacing the interface.

Direct manipulation is an implementation requirement recorded for the native build. It does not need to be added to the current visual prototype pass.

**R10 — Make the timeline scale with work.** Arrange lanes around necessary overlap, including meeting reservations, rather than allocating one lane to every account. Allow overlapping work blocks, preserving both intervals and showing them in separate rows where needed. Shared elapsed minutes count once in the day total and are split equally between accounts by default. Use stable account identity, readable spacing and short labels or indicators where blocks are narrow. Full descriptions remain available on selection and in review. Full-day bounds must include the actual work and reminder times, including work outside nominal office hours.

**Confirmed timeline direction:** replace Morning/Afternoon/Full day presets with continuous zoom and horizontal movement. Keep work, meetings, reminder markers and ticks coordinated on one time axis. Preserve selection and the user's time anchor while changing scale or position. Animate deliberate zoom/pan transitions so their direction is understandable; respect reduced motion with immediate or suitably reduced movement. Exact motion, zoom limits and navigation affordances remain native interaction work.

**Confirmed unified block model:** merge meetings and ordinary timeline blocks into one user-facing thing. A meeting is a time block with Meeting enabled, using the same Add time, selection, editing, moving and resizing flow. Meeting-specific repeat and time-treatment options extend that block. They do not introduce a separate meeting editor, a second timeline item or a duplicate work record when a reservation is logged. Preserve the block's identity, account, interval, optional description and links through those changes unless explicitly edited. Physical storage and recurring-series relationships remain implementation contracts under O03/O07/O08.

**Confirmed meeting entry:** use the same Add time form with a Meeting checkbox, revealing Count as work or Reservation until logged and optional repeat controls. Offer Remember my choice. A remembered treatment remains visible and changeable on later meetings; changing that preference must not change existing blocks. Count as work uses R06's past/current/future rules and normal shared-credit policy; reservations stay outside totals until explicitly logged. Both appear within Work, distinguished by a meeting marker and reservation treatment, with extra rows only for overlap. Basic repeat entry is confirmed; occurrence generation, series edits and deletion remain O08. This presentation does not commit the production storage model.

### Work placed ahead

**Confirmed recording policy:** BAT assumes that work placed ahead was worked as its interval passes, unless the user specifies otherwise. A 10:00–10:30 block becomes 30 minutes of recorded work at 10:30 without another prompt. Future portions must remain distinguishable from elapsed recorded time. Retrospective entries continue to record work immediately.

The muted block filling as time advances remains the visual direction to test. A pause control, more clearly integrated with the existing timer, is the user's suggested way to indicate an interruption or early finish. Test clipping a 15-minute block to 12 minutes. Whether pausing removes, retains or shifts its remaining minutes, how resuming works, and which block the control affects remain open in O01.

**Confirmed overlap policy:** users may deliberately overlap work blocks. Preserve both original intervals, descriptions, accounts and note links; do not reject the entry, trim another block or stop a live timer merely because another block overlaps it. Count the union of elapsed work intervals in the day total. Split each shared interval equally between its participating accounts by default, and let the user edit the allocation later without having to falsify the original timestamps. Keep interval duration distinguishable from credited duration in review and handoff.

For example, Acme 10:00–11:00 and Beacon 10:30–11:30 occupy 90 minutes. The 30 shared minutes contribute 15 minutes to each account, so Acme receives 45 credited minutes and Beacon receives 45. Three accounts sharing the same half hour receive 10 minutes each. Meeting reservations may overlap and contribute no credited work until explicitly logged. Exact allocation-override controls, repeated-account/project grouping and export rounding remain O01/O02 details. The prototype deduplicates repeated rows for one account before sharing across accounts, so an extra row cannot give that account extra weight.

### Time entry and interruption experiment

The current `bat-time-flow.html` experiment tests the following proposals for O01. Automatic elapsed recording, allowed overlap and equal default account shares are confirmed. Pause/remainder mechanics, optional replacement and override controls retain the proposal status described below.

- Enter all work through one Add time form in the day context, with exact typed times, duration shortcuts and a draft placement preview. Past/future behaviour follows the interval automatically. Save commits the interval; Cancel leaves the ledger unchanged. Compact the timeline tracks during editing so the form and its placement remain usable together.
- Pause the currently accruing allocation at the preview clock, preserving its elapsed portion as recorded work. Hold the unused minutes unscheduled, with explicit Resume and Finish actions. Held minutes contribute nothing to recorded totals. Resuming proposes those remaining minutes from a chosen start time; Finish removes the remainder without changing recorded work. Both are reversible.
- Save overlapping entries directly, retaining both records and calculating default shared credit. Show shared-time context in the draft. Only when the user explicitly chooses Replace instead, show the affected accounts, descriptions and exact before/after intervals before offering Replace overlapping minutes. Retain the existing portions outside the new interval, splitting a block when necessary. Preserve descriptions and note links on retained portions and offer Undo. Keep existing times returns to editing without applying a correction.
- Live recording uses the same ledger. In this experiment, a correction affecting the live interval explicitly pauses its timer, while ordinary overlaps leave the live timer running. The previous automatic stop at the next committed block is superseded by allowed overlap. The explicit-correction pause is still a proposal; Undo restores the live interval against the current preview clock and recalculates shared credit.

The example starts at 10:45 with room for a 25-minute retrospective entry. Place work at 11:00–11:30, advance to 11:12 and Pause, then advance to 11:20 and try Resume. The 18-minute remainder overlaps an existing 11:30 allocation. Save keeps both records; choose Replace instead to test the optional correction in context. The preview clock is a test control outside the depicted application.

## 6 Reminders and attention

**R11 — Keep reminders visible as a list.** The working-day dashboard needs a persistent, bounded reminder list as well as timeline markers and the pill count. A selected-item card alone provides too little awareness of the backlog. A long stack of expanded reminders provides too much information.

**Proposal to test:** show three or four compact rows, an obvious due count and an accurate count of additional due items. Each row shows enough title and timing context to identify the action. The selected row exposes its actions or detail. Completing or moving an item reveals the next one without making the window taller.

**R12 — Preserve overdue work.** Unhandled reminders from earlier days remain discoverable in the due queue. Make the scope of counts and filters clear. Distinguish items due now from upcoming items; avoid counting the same item in apparently separate backlog totals. The exact default queue scope, ordering and row count are open in O04.

**R13 — Use points for reminder times.** Place reminders at their scheduled times on the same time axis as work. Avoid duration-shaped reminder blocks. Group nearby points when needed and make the individual titles and exact times easy to reach. Selecting a marker and selecting its list row must stay coordinated.

Selecting a reminder marker first reveals its action, account and scheduled time, with deliberate Move and Done actions; do not open the rescheduler automatically. A grouped marker reveals its constituent reminders before a timing edit. Explore integrating the points into the timeline's shared axis/edge to reclaim the current tall reminder strip. Work and reminder records remain distinct even if their visual tracks share space. Keep the persistent bounded reminder list.

**R14 — Keep reminders lightweight and link substantial writing.** The normal quick reminder is a short action, its account and a precise date/time: for example, “Write press release for project.” Aim for the ease of one or two short sentences. This is a design guideline, not an arbitrary sentence or character limit. Keep the quick capture surface focused on those essentials, with a small amount of supporting context where useful.

Call notes, briefings, detailed instructions, quotations and source material belong in Notes, with a reminder action or linked reminder attached when needed. Keep long-form editing and formatting in the Notes workspace. Offer an explicit route to develop a reminder draft into a linked note while preserving its content and a concise reminder summary. A short reminder remains useful on its own and must not create a full document automatically. Preserve existing longer reminder content through editing and migration.

An explicit action on selected note text can create a linked reminder while leaving the writing intact. Scheduling remains deliberate; merely typing a day or date in prose does not create a reminder.

Offer a direct way to add a reminder at a chosen timeline time with that time already filled in. This creates the same reminder record as other entry points, without requiring a full note.

**R15 — Make reminders dependable beyond the toast.** Outstanding items remain visible until handled. Native validation must cover notification prominence, behaviour while BAT is in the background and what happens after sleep, restart or a missed scheduled time. The exact Windows notification presentation is still to be designed and tested.

### Accepted rescheduling interaction

The user has endorsed the compact timing behaviour. Its appearance and popup placement remain provisional.

- Show one destination day and time with a clear Move action and Cancel.
- Scrolling over the hours changes hours; scrolling over the minutes changes minutes. This supports a large move such as 09:00 to 15:00 without repeated minute adjustments.
- Retain precise typing, fine adjustments and faster movement while holding the adjustment buttons.
- Keep account, note content, reminder details and editing metadata outside this quick timing task.
- Keep changes provisional until Move. Cancel preserves the saved reminder. Offer Undo after a committed move.
- Make a date change, including a midnight rollover, clear without silently shifting a mistyped past time into a future day.

The prototypes also explore a draft timeline marker, a future starting suggestion for overdue items and specific wheel/hold sensitivity values. Those details are not all settled requirements. Choose and validate the default proposed time, gesture sensitivity and behaviour at date boundaries under O05. Show validation when needed rather than presenting an expired starting value and an immediate warning as the normal opening state.

Editing the reminder’s title, details or account remains available as a separate deliberate action.

## 7 Notes capture and writing

**R16 — Support two entrances to one editor.** From Notes, the user can create a document, name it and write. From Quick note, the cursor is ready for immediate writing and naming can follow. Both create the same kind of durable note with autosave.

The current writing and retrieval direction received positive walkthrough feedback. Replace the oversized Start note action with a modest, discoverable create action; do not use this review to restructure the Notes workspace.

An initial captured line may supply the starting title. Keep the title outside the writing page and allow an explicit rename. The exact point at which an automatic title stops updating remains a detail to validate.

**R17 — Organise after capture.** Content alone is enough to keep a note. Account/project assignment, tags, reminders and time-block links are optional subsequent actions. Unassigned notes remain available through recent notes and search. Carry clear client or meeting context when capture was explicitly launched from that context, and allow correction. A running timer’s account must not silently override a different capture context.

**R18 — Prioritise writing space.** Use left-aligned titles and headings, a comfortable text measure and substantially less wasted space. Read and edit the same surface. Begin with headings, bullets, bold, links and block quotes, with autosave while typing. Test pasted links, edits within lists, selection and undo through realistic writing. Keep the title and account chip above a continuous blank writing page that extends through the available window. Avoid a bounded textbox or contrasting editor rectangle. An empty page may offer grey encouragement that disappears on focus; the hint is never saved as content. Clicking unused writing space must allow typing.

**R19 — Keep formatting optional.** Support keyboard shortcuts and selected-text actions. Offer an optional floating formatting bar for button-based editing, shown near the bottom of the writing pane above the text without taking permanent document space. It can tuck away at smaller sizes while the underlying capabilities remain reachable. Do not require a permanent toolbar or a separate formatting mode to write.

**R20 — Preserve the writer’s place.** Closing or switching away from a note preserves content, selection and useful navigation context. Returning to the library restores the previous collection, search, filter and position. Timer operation remains accessible and uninterrupted throughout.

Clean copying out of BAT matters for reuse elsewhere. Markdown/plain-text portability and Word-appropriate copying or export need explicit treatment in O07. Images, attachments, tables and a full rich-text feature set are not commitments created by the inspiration screenshots.

## 8 Notes organisation and retrieval

The confirmed direction is a nested, interconnected and searchable library. Bear, Drafts and Typora supply interaction references, not a visual template to reproduce.

**R21 — Provide several reliable routes back to a note.** Support recent notes, account/project context and search across titles and body text. Search results need snippets around matches, useful context and enough date information to distinguish repeated titles such as Client call. Make any search scope visible and make a search across all notes easy to reach.

**R22 — Make the organising structure useful without duplicating documents.** Explore a context tree, a compact list of notes or search results, and a generous editor. On narrow windows, tuck navigation away and retain a clear route back. One saved note may appear in several useful collections.

**Confirmed organising direction:** assigning a note to Acme gives it a home in an Acme folder or branch. Nested tags can provide routes into subdivisions within that branch. Capture without an account remains valid. The user needs to see this in practice before settling the detailed behaviour.

Cross-account relevance must preserve that home and make the additional connection understandable. A brainstorming note created for Account One may also be useful to Account Two. Prototype a route from Account Two to that same note, showing its Account One origin and its relationship to Account Two. Do not require a copied document or silently change the home account when adding a reference.

The proposed implementation has three complementary relationships:

| Relationship | Proposed role |
| --- | --- |
| Work context | An optional home account/project reused from BAT’s work destinations and shown as a folder-like branch. Other relevant accounts can reference the same note; the distinction between home and related context must be visible. Exact controls remain to be prototyped. |
| Personal tags | Optional themes, including nested tags, provide subdivisions and overlapping collections. Test how a tag creates a route within an account branch and how cross-account references are represented. Final syntax and editing behaviour remain open. |
| Note links | Explicit connections between documents, with a linked-from view for returning to the source of a connection. Renaming a note should preserve navigation. |

**R23 — Keep text and work metadata distinct.** Markdown headings, quoted hashtags and ordinary prose must not accidentally reassign an account or create a reminder. Define the boundaries between Markdown syntax, optional inline tags and structured work context before integrating with the existing note parser.

A note subdivision or tag does not automatically create a billable project or external timesheet code. Work destinations and writing organisation have related but distinct purposes.

**R24 — Replace the existing-note dropdown.** Linking a note to a time block must work with hundreds of documents. Test a few recent notes plus title/body search, relevant account/project context and match snippets. Include unassigned notes and a clear way to reach other contexts. Reuse the library’s retrieval approach so note linking and note browsing stay consistent.

The next Notes prototype should cover capture, development, organisation, cross-linking and retrieval together. Optional wiki-link syntax, backlink placement and the exact pane layout remain proposals to validate under O06.

## 9 Accounts projects and agency codes

**R25 — Preserve distinct work identities.** Retainers, standalone projects and new-business prospects must remain distinguishable. Allow several prospects to map to one external New Business code while each original block retains its prospect, interval and description.

**R26 — Keep activity separate from work identity.** A project or client identifies where work belongs. A category such as Press office or Client call describes what the user did. Support configurable categories and descriptions suited to the destination timesheet.

**Confirmed account model:** a short-lived project can be an ordinary account. A three-week project needs no special setup or mandatory parent; the user can hide it from active selection when finished while retaining its history. Agency-wide non-billable work can likewise use an ordinary account named Agency time, Non-billable or another user-chosen name. Account-specific administration can remain a description such as Account management on that account's block.

Support optional projects beneath a retained account where an agency needs separate billable destinations. For example, Account Two can contain Press Office and Campaign projects with distinct external codes. Users who need only descriptions can continue entering Press office or Client call without creating those projects. No project hierarchy or special internal-work system is required for the basic workflow.

**Presentation to test:** related work can inherit top-level colour identity. Show a full destination path where the user is choosing or reviewing an entry. Avoid making every subproject another permanent lane or unrelated colour in the overview.

The flat default and optional nested capability are settled. Storage shape, parent/project rollups, budget attribution and external-code defaults remain in O02. A sample containing eight peer accounts alone does not validate those details.

## 10 Day dashboard visual hierarchy and resizing

**R27 — Keep the overview scannable.** Use stable account colours, familiar icons for repeated actions, concise labels and clear selection. Preserve names and descriptions where they identify work or support a decision. Provide accessible names and useful focus/hover detail for icon actions. Use readable Light and Dark treatments.

The account key should represent relevant work in the current view. Short blocks can use abbreviations or indicators, with complete context available through selection. Dense full-day views need spacing, clear time ticks and a workable path to smaller intervals or detailed entries.

**R28 — Bound the amount of visible detail.** Keep the timeline visually primary on the Timesheets dashboard, with one attached selected-item detail area supporting it. Keep reminder points visually distinguishable on the shared time axis and a compact, persistent reminder queue for backlog awareness. A separate tall reminder track is no longer required; integrated marker placement awaits comparison. A chronological entry list can be folded away during normal timeline work. Weekly handoff keeps the text required for accurate transfer visible.

The landing page must offer useful orientation and clear actions before the user selects a record. An isolated block inspector and sparse example data are insufficient to evaluate that experience. Keep meetings represented when evaluating the whole working day.

**Current layout direction to evaluate:** one compact toolbar below a broad draggable region with a prominent live clock, a primary timeline, bounded reminders and a few recognisable recent-note previews on one shared surface. Avoid duplicate pill/workspace controls, a large greeting and repeated padded cards. Keep recording controls optional and logged-work detail foldable. Reveal block details on selection. Preserve useful account names, accessible action names and exact times while reducing explanatory copy. Quiet must not become sterile: test with a populated fictional agency day, useful reminder summaries and recognisable note excerpts. Use window height for the active task and bounded content areas, preserving the header and timeline while lower content scrolls. Do not add decorative filler or stretch text merely to occupy space. A time-entry suggestion must never assume an unallocated gap was worked or create recorded time without the user's action.

**R29 — Resize without losing work.** Test wider, taller and compact arrangements with the same selected record, timeline position and note draft. Collapse empty rows. Tuck away less-used navigation and optional recording controls without separating meetings from Work. Provide a broad draggable top region rather than requiring a precise hit on a small grip; exclude interactive controls from dragging.

When reminders no longer fit beside the day context, place their list above Recent work in the stacked layout. Outstanding actions take priority over the historical list already represented on the timeline. Keep the meeting or selected-record context reachable above that list.

Zoom and horizontal movement replace the earlier day-part buttons. Preserve selection, reminder backlog and recorded totals while navigating. Prototype hours and the current 900×620 development default are review choices, not a fixed working-day policy or accepted native minimum size.

The 12 December walkthrough calls for ordinary mouse-wheel timeline panning alongside zoom; the exact pan/zoom gesture mapping remains to test without hijacking page scrolling or reminder hour/minute wheels. Remove redundant visible Work/bell lane labels while preserving accessible semantics. Reclaim that space for readable work blocks and effective zoom; added height alone cannot solve very short intervals. Previous/next-day arrows flank the displayed date, and clicking the date opens a calendar for larger jumps. Crossing month/year boundaries must preserve context without changing records. Make weekly review recognisable as a review/handoff destination rather than an obscure control mixed into zoom; it is an occasional task, not another primary capture action. Hold the proposed Notes-left/Reminders-right swap pending review.

Choose the native minimum size through task testing on 1080p at 125 percent scaling, including side-by-side use with an external timesheet. The prototype’s 600-pixel frame height, 700-pixel compact option and rendering at 320 pixels are experiments, not a native minimum-size specification.

Retain the shared timeline/reminder relationship during visual simplification. The latest dashboard’s reduced text and colour treatment are a candidate visual direction; the user’s subsequent reminder-list feedback is an outstanding requirement against it.

### Seasonal touches and Easter eggs

**Confirmed direction:** reintroduce small seasonal touches and occasional Easter eggs as part of BAT's character. Take inspiration from the original application's approach while allowing a fresh treatment for the reset.

**Placement proposals to explore:** a seasonal detail on the bat or pill, a small dashboard accent, or an occasional subtle response elsewhere in the app. Keep these touches subordinate to writing, time labels, account identity and reminder urgency. They must preserve the compact window and the app's unobtrusive presence during other work. Check Light and Dark appearance and honour reduced-motion preferences.

The seasonal calendar, motifs, placements, visibility preferences and delivery timing remain open under O12. Their inclusion does not commit the reset to reproducing the old decorations exactly.

## 11 Weekly review and manual handoff

**R30 — Support deliberate transfer to an agency timesheet.** Provide a chronological list grouped by day with destination, start/end, duration, activity category and short description. Keep descriptions readable and easy to copy. Let the user track entries already transferred and flag missing descriptions where the destination requires them.

**R31 — Reconcile every view.** Weekly, daily, account and external-code totals derive from the same recorded blocks. Show combined New Business totals with an expandable view of the original prospect blocks. Preserve a path to supporting full notes without making note creation part of time entry.

**R32 — Keep budget pace useful.** Make weekly hours and account budget review reachable. Label the budget period explicitly so a monthly budget is not confused with a weekly total. Budget figures and external-code grouping remain requirements carried forward from the original brief, beyond the small handoff demonstrated so far.

The current Week concept supports manual entry into Float or a similar application. Automatic integration is outside the first reset pass. Future integration must preserve original block detail and reconciled totals.

## 12 Implementation scope and data protection

**R33 — Preserve the reliable foundations.** Explore reusing the existing clock, ledger and shared Core/Storage capabilities as the starting point. Choose the native interface and editor integration deliberately; the browser prototype’s editor component is not a native technology decision.

Complete a foundation and repository review before the implementation plan. Reconcile the source/package baseline, assess reuse boundaries and test a small native writing slice before choosing the UI/editor approach. Set up a new application repository with the governing design material and portable development instructions. The repository strategy and technology recommendations in the [Foundation and Repository Review](BAT-foundation-review.md) remain provisional under O13.

Retain useful existing CSV export and compare the proposed weekly list with the existing Timesheet table before replacing its handoff workflow.

The existing note/account shorthand needs review before Markdown and personal tags are introduced. Structured context, note content and reminder timing must remain unambiguous through editing and migration.

**R34 — Make changes recoverable.** Preserve useful undo across time edits and provide clear reversal for reminder moves. Define what deleting a block, note, tag, meeting or reminder does to its links and dependent records. Test autosave and recovery before relying on BAT as the primary repository for call notes.

**R35 — Prove migration and real Windows behaviour.** Before daily-use adoption, decide how existing accounts, time records and notes come across, then reconcile hours and original descriptions. Validate background operation, multiple monitors, scaling, global capture shortcuts and notification behaviour in the actual application.

The first build excludes advanced recurrence, a full rich-text suite, new external integrations and naming exercises. Broad theme exploration remains outside the first pass. Seasonal touches and Easter eggs are included in the reset direction, with their scope and delivery timing to be settled under O12. Preserve existing useful capabilities unless a replacement decision is explicit. Recent prototypes omitting budgets, meetings, break controls or migration do not establish their removal.

## 13 Open decisions and early issue checks

The recording default and the account model are resolved at the product level. The Notes home-and-reference direction is established for prototyping. O01, O02 and O06 below retain only the remaining interaction, accounting-detail and structural questions.

| ID | Decision or tension | Resolve before |
| --- | --- | --- |
| O01 | Automatic elapsed recording without reconfirmation is settled. Review the time-flow proposals for pausing the accruing block, holding unused minutes, resuming or finishing, optional explicit overlap replacement and live-timer interruption handling. Allowed overlap and equal editable default account shares are settled. Specify allocation-override editing, persistence through block changes, repeated-account/project grouping and export rounding. Pause/remainder and explicit replacement mechanics still need review before becoming native policy. | Authoritative time calculations, storage transitions and weekly handoff for planned work. |
| O02 | Ordinary accounts cover standalone projects and agency time; nested billable projects are optional. Define parent/project rollups, budget attribution, external-code defaults and history-preserving hiding. | Committing the account/project schema and building project-based library views. |
| O03 | What links are allowed among notes, blocks, meetings and reminders, and what survives a rename, archive or deletion? Confirm multi-action notes and relevant cardinalities. | Storage and link-navigation contracts. |
| O04 | What does the persistent queue show by default, and how many compact rows fit? Define overdue ordering, upcoming scope, counts and coordination with the selected day. Review an actionable due indicator, read-first marker detail and integrated points without a tall separate track; preserve bounded backlog visibility. | The next reminder-dashboard prototype. |
| O05 | What future time should an overdue reminder initially propose? Calibrate wheel and hold behaviour, date rollover and popup placement without making the normal interaction busy. | Native rescheduling implementation. |
| O06 | Prototype an account home, nested tag subdivisions and cross-account references to the same note. Decide how home versus related accounts are displayed, how tags map to branches, and how search scope, duplicate titles, links and adaptive panes behave. Review sidebar clutter before making significant structural changes; the current Notes direction has positive user feedback. | Finalising the Notes organisation model; test the alternatives in the dedicated Notes and searchable-linker prototype. |
| O07 | How are Markdown, metadata and internal links stored and copied or exported? Define autosave/recovery and a path to useful reuse in Word or other tools. | Editor/storage integration and import/export commitments. |
| O08 | Meeting entry in Add time, its two time treatments and optional remembered choice are confirmed. Define repeat frequencies, occurrence generation, single-occurrence versus series edits/deletion, exceptions and logging a reservation without duplication. Break handling and budget review remain open. | Authoritative meeting/recurrence implementation and declaring feature parity. |
| O09 | What minimum native size and layout work at 1080p/125 percent scaling beside another app? How are focus and drafts restored after resizing or temporary expansion? | Native layout limits and window behaviour. |
| O10 | What remains due after sleep, restart, an obscured toast or a missed scheduled time? How are actual local time, timezone changes and clock changes handled? | Trusting native reminder delivery and background operation. |
| O11 | How should frequent quick reminders and urgent quick notes be exposed without forcing either through the other workflow? Review the workspace header and pill as one coherent composition: live clock placement, capture hierarchy, optional recording, actionable due state, deliberate Quit and occasional window/review controls. Test distinct actions/shortcuts, contextual prefilling, draft recovery and compact sizing. Retain accessible names, keyboard routes and distinct capture intentions. Reminder-first frequency is a user-informed assumption; current header/pill styling and ordering are unaccepted. | A focused design comparison before major header/pill implementation. |
| O12 | Which seasonal moments, motifs and Easter eggs suit the reset, where should they appear, and what visibility preferences and delivery timing are appropriate? Preserve operational clarity, compact sizing, Light/Dark legibility and reduced-motion behaviour. | Seasonal presentation and implementation planning. |
| O13 | Which desktop/shared-package source baseline, reuse boundaries, UI/editor approach and target versions should underpin the reset? The public repository is BasicallyGod/Basic-Advanced-Timer-Reset; desktop and shared-package commits are pinned in the foundation review. Windows-first delivery is confirmed; cross-platform support is a distant possibility. Direct Microsoft WebView2 is the preferred Windows host candidate. The proposed thin host/UI composition must pass W01 in the implementation plan; installed-build comparison, storage reuse and remaining native validation are still open. | The implementation plan and application scaffold. |

### Superseded interaction assumptions

- A directly exposed workspace Quit button, inert due badge, mandatory separate tall reminder track and marker-click-to-reschedule are superseded by deliberate exit, actionable due awareness, integrated-point exploration and read-first reminder detail. See the [native walkthrough](reviews/2026-12-12-native-walkthrough.md). Final composition remains a design review, not an implemented layout.

- Mandatory time-block descriptions, shrinking the full dashboard for reminder capture and a directly exposed pill Quit button are superseded by optional descriptions, capture in place and pill-menu Quit. Use R03/R05/R07.

- A dedicated meeting lane and mandatory reservation treatment are superseded by meetings within Work and an explicit, optionally remembered time treatment. Use R10 and O08.
- Morning/Afternoon/Full day buttons, duplicate pill/workspace toolbars and repeated padded dashboard cards are superseded by zoom and a compact shared desktop surface. Use R10/R28/R29.

- A Past work/Ahead toggle in Add time is superseded by interval-based inference in one form. Use R06.
- Creating a short note and then reopening it is not the required path into the full editor. Use R05 and R16.
- Clicking a time block to create/open a full note automatically is superseded by selection and explicit note actions. Use R08.
- Beginning with a time block is not a prerequisite for call notes. Use R16, R17 and R24.
- A reminder counter and an on-demand popup alone do not provide enough backlog visibility. Use R11 and R12.
- A comprehensive rescheduling form is superseded for quick timing changes by the compact accepted control. Use Section 6.
- Flat eight-account examples and prototype colour palettes do not decide project structure or all window sizes. Use O02 and O09.

## 14 Validation scenarios

Run scenarios against realistic sample data and, where relevant, compare the equivalent task in Alpha. Record the result, actual steps and failures against the requirement IDs. Browser results and native results must be labelled separately.

| Scenario | What it needs to prove |
| --- | --- |
| Native walkthrough follow-up | Single-click a block to inspect; double-click it to edit. Double-click empty timeline space to draft time at that position and cancel without recording. Pan with the wheel and zoom without changing records or losing selection. Step dates with arrows, open the calendar and find weekly handoff. Select a reminder point to read it, then explicitly Move; open the queue from due state. Check compact layouts, overlapping hit targets, focus and keyboard alternatives. Evaluate the header/pill together before implementation, retaining independent capture and safe Quit. |
| Lightweight reminder and richer note | Quickly capture “Write press release for project”, assign its account and set an exact time without creating a full note. Then try a reminder requiring substantial background: write that content in Notes and attach a reminder action. Check concise reminder summaries, direct access to the full note and preservation of draft text and existing long reminder content. |
| Seasonal character | Try proposed seasonal details in the pill, dashboard and writing views at compact and larger sizes, in Light and Dark and with reduced motion. Confirm that time labels, account identity, reminder urgency, controls and writing remain clear and usable. |
| Quick capture intention | From another application, capture several short reminders with exact times, then immediately take a call note while the timer continues. Each route opens directly into its intended task. Repeat from different account/meeting contexts and after using the other capture type. Check discovery, steps and any explicit change of intention without losing draft text. Reminder capture must not require a full note, and note capture must not require scheduling. |
| Timeline range continuity | Select a block, zoom into its interval, pan earlier/later, then zoom out to the whole day. Work, meetings, reminder markers and ticks stay coordinated; selection, time anchor and totals persist. Check narrow widths, keyboard access and reduced motion. Native animated continuity remains an implementation requirement. |
| Opening BAT | Start with a realistic populated day and no selected block. Identify recorded work, the next meeting, relevant notes and the reminder backlog. Add recent time or amend a description directly. Compare a focused time range with the full day, including overlapping meeting reservations. Confirm that the page supplies useful actions without expanding every record or requiring live tracking. |
| Manual workday | Enter past work and a future 10:00–10:30 block. Let time pass and verify automatic elapsed recording with no second confirmation. Correct it afterwards; test the pause proposal and show its effect on remaining time. Move, resize and describe blocks, including early and late work. Resolve O01 mechanics before asserting collision and pause totals. |
| Shared work and overlapping meetings | Save Acme 10:00–11:00 and Beacon 10:30–11:30. Preserve both intervals; show 90 minutes for the day and 45 credited minutes per account. Test triple overlaps, repeated-account rows, planned elapsed time and a continuing live timer. Edit allocation later and reconcile day/account/export totals; test optional replacement separately. Allow overlapping reservations without recording either automatically. Choose each meeting treatment, remember one, reopen and override it, then remove the remembered default. Existing meetings retain their own treatment. Add a normal block, enable Meeting, edit/move it through the same controls, and log a reservation without creating another block; preserve identity and links. Test elapsed/shared credit for Count as work and exclusion of reservations until explicitly logged. |
| Call capture | From another app while tracking Account A, open Quick note and type immediately. Associate the note with Account B or a project later, develop a quotation and source link, then close and resume work. No extra time block or reminder is required to save it. |
| Later time association | Link that note to an existing call block or add its retrospective time from the note. The original short description and duration remain intact unless explicitly edited. |
| Reminder backlog | Use overdue items from earlier days and many upcoming reminders. Keep a bounded list visible, show accurate additional-item counts, move or complete items and reveal the next one. The window does not grow with the backlog. |
| Fast rescheduling | Move a reminder from morning to afternoon by scrolling hours; refine minutes, type an exact time, change the day and cross midnight. Check Move, Cancel, Undo and preservation of reminder content and links. |
| Interconnected notes | Capture unassigned writing, assign a home under Account One and use a nested tag subdivision. Make its brainstorming content discoverable through Account Two while showing its Account One home. Edit the same document from either route; test note links, search, renaming and return navigation. Compare presentations before fixing the model. |
| Large library retrieval | Use hundreds of notes, repeated Client call titles and body-only search phrases. Find the correct note by context and a phrase, then use the same retrieval approach to link it to time. |
| Mixed work structure | Use eight accounts and five projects, including a three-week project set up as an ordinary account and optional Press Office/Campaign projects with separate codes beneath a retained account. Use an ordinary Agency time account for unrelated internal work and descriptions for client-specific administration. Hide the completed project without losing history. Include prospects and validate readable selection and handoff. |
| Weekly handoff | Review a realistic week, correct a missing description and transfer entries into Float or an equivalent tracker. Map two prospects to one external code and reconcile the combined total with the individual blocks. Check a budget with its stated period. |
| Reversal and continuity | Undo a mistaken time edit or reminder move while recording continues. Resize or switch workspaces mid-note and restore context, selection, filters and drafts. |
| Clock and attached pill | Compare clock-only and clock-plus-recording views while adding time manually. Open an attached reminder drawer, choose a precise time, cancel and reopen it, switch explicitly to Quick note and return to the pill. Preserve drafts, focus and recording state; check keyboard access, reduced motion and narrow monitor work areas. |
| Borderless window controls | Move using the grip and a keyboard route, resize the workspace from its edges, expand/restore, minimise to taskbar and return to the pill. Confirm the standard title-bar buttons are absent, Quit remains discoverable in both sizes, and every quit route preserves writing and checkpoints recording. Check work-area limits and recovery after a display is removed. |
| Native desktop operation | Test global capture from another app/monitor, background timing, break/account controls, notifications and recovery after sleep/restart. Use the high-resolution laptop and 1080p/125 percent cases. |
| Migration and recovery | Bring representative existing records across, preserve descriptions and links, reconcile hours, and recover a note after interrupted saving. |

## 15 Sequence of design work

1. Prototype the bounded reminder queue within the shared timeline dashboard. Keep the accepted compact rescheduling interaction and coordinated markers.
2. Evaluate the dedicated Notes/library prototype covering writing space, left alignment, an account home, nested tag views, cross-account references, note links, search and the replacement for the existing-note dropdown. Refine the model from user feedback before treating its presentation as accepted.
3. Validate automatic planned-time recording, allowed overlap with equal account shares, editable credit allocation and the pause proposal. Validate ordinary accounts and optional nested billable projects with mixed project/admin examples; settle rollups and code defaults before committing schemas and accounting details.
4. Validate handoff, mappings, budget periods and the broader meeting/break workflows against the same recorded data.
5. Implement and test native interaction, resizing, storage, notification delivery and migration. Direct block manipulation is part of this build work.

Steps can inform one another. Dependencies in Section 13 govern when a tentative choice is safe to turn into authoritative behaviour.

## 16 References and revision control

### Project references

- [Original reset brief](references/BAT-reset-design-brief-original.md), retained unchanged.
- [Discussion decision log](bat-design-decisions.json), supporting history for this specification.
- [Existing Alpha user guide](https://github.com/BasicallyGod/Basic-Advanced-Timer/blob/c6d0a67fd3205e355255f9ddf1148f41596f662c/app/README.md) and [display and Timesheet design notes](https://github.com/BasicallyGod/Basic-Advanced-Timer/blob/c6d0a67fd3205e355255f9ddf1148f41596f662c/docs/design/display-data-presentation.md), local implementation references rather than proof of reset behaviour.
- [Earlier display plan covering seasonal decorations and reduced motion](https://github.com/BasicallyGod/Basic-Advanced-Timer/blob/c6d0a67fd3205e355255f9ddf1148f41596f662c/docs/design/eink-display-plan.md), historical design context for seasonal character rather than a commitment to reproduce that appearance.
- User-supplied editor screenshots informed the discussion. They are not redistributed in this repository; the public interaction references below retain the source context.

### Implementation sequence

The [Windows-first implementation plan](../implementation-plan.md) defines staged delivery and acceptance gates. The [platform decision](../decisions/0002-windows-first-delivery.md) records confirmed delivery priority and the proposed composition to validate in W01. These do not silently resolve the remaining product policies.

### Native feasibility evidence

The first [native Notes slice](../experiments/native-notes-feasibility.md) tests direct capture, file-backed notes, explicit work links and the pinned Core clock. Its partial results inform O07/O13; it does not settle the stack, storage schema, shortcut choices or open product policies.

### Prototype references

| Prototype | Use as a reference for | Qualification |
| --- | --- | --- |
| `bat-time-flow.html` | A 25-minute past entry, a planned half-hour, pausing after 12 minutes, holding/resuming 18 minutes and previewing overlap corrections. Includes Undo, shared note links, the dashboard context and a manually advanced clock. | Allowed overlap and equal default shares are confirmed; pause/remainder and explicit correction mechanics remain proposed under O01. Browser checks cover exact elapsed totals, held minutes excluded from totals, trim/split corrections with note links retained, live overlap with union totals, optional replacement, cancellation, Undo, Notes continuity, state restoration and 320–1024 pixel layouts. The clock is simulated; native gestures, background timing and range animation are not implemented by this experiment. |
| `bat-day-dashboard.html` | A useful landing overview, primary manual time entry, next-meeting notes, recent work, a separate meeting lane and bounded reminder backlog. Morning and full-day ranges use eight accounts, eleven seeded work blocks, three meetings and 150 notes. | The layout is a new proposal awaiting user feedback. Browser checks cover time entry/editing, retained overlaps with shared credit and readable work rows, meeting edits without recorded-hour changes, direct meeting-note capture and reopening, retrieval, reminder reversal, saved-state restoration and 320–1024 pixel layouts. Uses sample data and a fixed clock. Native accounting transitions, dragging, notifications, recurrence, budgets and weekly handoff still require their separate work. |
| `bat-notes-library.html` | An account home and related-account routes to one note, nested tag views, title/body search with snippets, direct writing, links/backlinks and searchable time-block linking. | Notes organisation remains an experiment awaiting user feedback. Uses 150 sample notes and a fixed preview clock; the small Timesheets view supplies integration context and does not replace the full dashboard or its remaining requirements. Browser checks cover cross-account editing, pasted-link editing, in-list amendment, formatting undo, state restoration and layouts from 320 to 1024 pixels. Native storage, notifications and global capture are unverified. |
| `bat-dashboard-hierarchy.html` | Eight-account visual hierarchy, shared timeline, selection and manual handoff layout. | Persistent reminder-list changes and the deeper Notes work are still outstanding. |
| `bat-scroll-reschedule.html` | Accepted hour/minute wheel interaction within the compact mover. | Styling, popup position and gesture calibration remain provisional. |
| `bat-quiet-reschedule.html` | Reduction of quick rescheduling to one destination and fine/faster adjustment. | Later wheel behaviour is demonstrated in the scroll prototype. |
| `bat-two-workspaces.html` | Independent Timesheets and Notes, capture first and optional later association. | Later prototypes restore the timeline’s stronger reminder connection. |

Build the three current references from [portable prototype sources](../../prototypes/README.md). Older named experiments are historical references and are not included in this initial repository. Prototype files demonstrate specific interactions; this specification defines the current combined direction.

### Notes interaction references

- [Bear tags and nested tags](https://bear.app/faq/how-to-use-tags-in-bear/).
- [Bear note links](https://bear.app/faq/how-to-link-notes-together/) and [linked-from navigation](https://bear.app/faq/how-to-use-the-info-panel-table-of-contents-and-backlinks-in-bear/).
- [Typora interaction article supplied by the user](https://notesaboutnotetaking.wordpress.com/2020/05/15/typora-markdown-as-wysiwyg-as-it-can-get/) and [Typora Quick Start](https://support.typora.io/Quick-Start/).

These references inform navigation, search and writing patterns. Their full feature sets, platforms, commercial terms and visual styling are not BAT requirements.

### Revision history

| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 21 November 2026 | Consolidated the reset brief and design discussion into a current specification, with requirement IDs, accepted interactions, open decisions, superseded assumptions and validation scenarios. |
| 1.1 | 21 November 2026 | Confirmed automatic elapsed recording without reconfirmation, a default conflict for doubled recorded work and overlapping meeting reservations. Established ordinary accounts for standalone projects and agency time, with optional nested billable projects. Added the Notes home-account and cross-account-reference direction, narrowed the remaining open decisions and updated validation scenarios. Pause mechanics and the Notes presentation remain to be tested. |
| 1.2 | 21 November 2026 | Added the Notes/library experiment and its browser validation evidence. The presentation and organisation model remain subject to user review; recording, account and reminder policies are unchanged. |
| 1.3 | 21 November 2026 | Recorded positive feedback on the Notes flow and responsive widths. Applied the selected 176-pixel navigation width and writing focus to this prototype; these are prototype preferences, not native size limits. Reinforced the timeline's primary position on Timesheets while retaining the separate reminder track, bounded queue and folded entry list. The revised timeline presentation awaits review. |
| 1.4 | 21 November 2026 | Recorded the need for an inviting, immediately useful landing page and restored meetings to whole-day evaluation. Added a populated day-overview proposal with next-meeting notes, recent entries and primary manual time entry. Its arrangement awaits user feedback; an unallocated gap remains unrecorded until the user explicitly adds work. |
| 1.5 | 21 November 2026 | Recorded positive feedback on the populated dashboard and Notes. Prioritised reminders above Recent work when the layout stacks. Added an Afternoon range and tested icons with labels as range controls. Recorded Notes sidebar clutter as a review topic without making structural changes to that workspace. |
| 1.6 | 21 November 2026 | Added the final implementation requirement for coordinated pan and zoom transitions between Morning, Afternoon and Full day, preserving spatial continuity, record identity and selection, with reduced-motion support. |
| 1.7 | 21 November 2026 | Added the focused time-entry and interruption experiment. Recorded proposed held remainders, resume/finish behaviour, explicit trim/split overlap correction, Undo and live-timer safeguards. O01 stays open for user review; browser evidence does not establish native timer behaviour. |
| 1.8 | 21 November 2026 | Removed the Past work/Ahead toggle following user feedback. Add time is one form; the entered interval determines past, current and future behaviour automatically. Browser checks cover changing the same unsaved interval between past and future before committing. |
| 1.9 | 21 November 2026 | Recorded the quick-reminder versus quick-note entry-point tension as O11. Prioritised direct reminder creation while preserving immediate independent note capture. Added a labelled-actions/shortcuts proposal and a validation scenario; final pill hierarchy and contextual defaults remain open. |
| 1.10 | 21 November 2026 | Clarified reminders as lightweight action/account/time records, with substantial writing kept in linked Notes. Restored seasonal touches and Easter eggs to the reset direction, added O12 and validation scenarios, and clarified the distinction from broader theme exploration. |
| 1.11 | 21 November 2026 | Added the initial Foundation and Repository Review and O13. Established source-baseline reconciliation, reuse assessment, native editor feasibility and new-repository preparation as work before the implementation plan. No final stack or remote repository has been created by this review. |
| 1.12 | 21 November 2026 | Established the user-selected public reset repository, pinned Alpha/stable and Core/Storage 0.10.1 source provenance, and made the selected prototype sources and design references portable. Native feasibility and reuse decisions remain open under O13. |
| 1.13 | 21 November 2026 | Added the runnable native Notes feasibility experiment and its evidence. Recorded passed capture/persistence/timing checks and remaining accessibility, clipboard/source and native scaling gates. Production stack and schema decisions remain open. |
| 1.14 | 21 November 2026 | Recorded the native keyboard-focus fix, verified link Apply/Cancel and F6/Tab navigation, and supporting editor-selection regression. Accessibility and broader native feasibility gates remain open; experiment shortcuts do not settle O11. |
| 1.15 | 21 November 2026 | Recorded native compact-window checks at actual 125% DPI, responsive link fields, explicit editor semantics and the offscreen accessibility/rendering comparison. Physical 1080p, mixed-DPI and assistive-technology gates remain open. |
| 1.16 | 21 November 2026 | Added the direct Microsoft WebView2 host comparison. Recorded visible writing with native document structure and capture/persistence checks. Recommended it as the stronger Windows host candidate; the production shell and full accessibility validation remain open. |
| 1.17 | 21 November 2026 | Confirmed Windows-first delivery with distant cross-platform support. Added the staged implementation plan, platform decision and production-frame milestone. Retained explicit gates for accounting, links/storage, native validation and migration. |
| 1.18 | 21 November 2026 | Added the running Windows production-frame slice and its [evidence](../experiments/windows-production-frame.md): independent capture, revision-acknowledged note/reminder persistence, Core clock, failure recovery and responsive writing. W01 remains in progress; development snapshot/restart behaviour does not settle production storage, planned-work or capture policies. |
| 1.19 | 22 November 2026 | Added visible Quit actions in both surfaces after user feedback that exiting was undiscoverable. Window close buttons now quit; Minimise to pill remains explicit. Quit preserves the save/checkpoint gate and stays open on failure. |
| 1.20 | 22 November 2026 | Superseded overlap rejection: retain overlapping work and count shared elapsed minutes once, split equally between accounts by default and editable later. Updated dashboard/time-flow references with union/account credit, separate overlap rows, direct Save, optional replacement and live continuation. Native credited-ledger integration and allocation override controls remain W02 work. |
| 1.21 | 24 November 2026 | Recorded Store-use feedback: explore a timeline-led landing without a permanent account column, recent-note previews, clock/optional-timer presentation and attached pill drawers. Reaffirmed immediate precise reminder capture. Layout, timer redesign and gadget-like expansion remain proposals under O09/O11; live tracking and independent Notes workflows remain supported. |
| 1.22 | 24 November 2026 | Added the connected pill/dashboard comparison, preserving the earlier references. Browser checks cover independent reminder/note capture, retained drafts, exact wheel/typed times, date rollover, recent-note reopening, recording-context continuity and compact/reduced-motion layouts. Native gadget behaviour and final presentation remain unaccepted. |
| 1.23 | 1 December 2026 | Confirmed removal of standard Windows title-bar controls with integrated movement, resizing, expand/restore, minimise and visible save-gated Quit. Added the native connected-window development slice, attached exact reminder capture, retained drafts, independent full-editor Quick note and real Core clock/recording context. W01 acceptance, final styling and reminder delivery remain gated. |
| 1.24 | 1 December 2026 | Recorded the keyboard validation follow-up and fixes for delayed capture focus and Window-menu Escape dismissal. Expanded browser keyboard checks pass; the production editor and 14 application/recovery checks pass. Narrator automation and unavailable mixed-DPI hardware leave those native gates open. |
| 1.25 | 12 December 2026 | Recorded completed native failed-save Quit/retry/restart and keyboard checks. Fixed full-workspace restoration leaving the reminder drawer above the editor, preserved its draft, and retained the original reminder focus target across the Windows handoff. Native build, frame regression and 14 application/recovery checks pass; remaining W01 gates stay explicit. |
| 1.26 | 12 December 2026 | Recorded the quieter desktop direction, broad drag region, shared Work/meeting timeline and continuous zoom. Confirmed explicit meeting time treatment with optional remembered choice. Added a labelled native-hosted layout preview; manual blocks and weekly repeat remain in-memory examples without authoritative accounting or recurrence. |
| 1.27 | 12 December 2026 | Responded to the quieter layout feeling sterile: optional time descriptions, populated disposable agency data, prominent live clock, continuous full-height writing with an ephemeral hint and floating tools. Dashboard reminder capture preserves window size; pill Quit moves behind its menu. Zoom and meeting treatment flow are retained. Styling remains under review; accounting/recurrence and W01 gates stay explicit. |
| 1.28 | 12 December 2026 | Made the meetings/time-block merger explicit: one user-facing block and shared creation/editing/manipulation flow, extended by Meeting options. Preserve identity and links; logging a reservation must not duplicate the block. Production storage and recurrence contracts remain open. |
| 1.29 | 12 December 2026 | Consolidated prototype main through PR #6 with the Windows branch. Preserved both revision histories and mapped prototype R36–R40/O14–O16 into the governing requirements. Retained the reviewed overlap, conversion-link and whole-day reminder fixes. Added isolated saved native work/meeting records, C# default credit, note navigation, reminder edits/Undo and a weekly clipboard handoff; remaining production/acceptance gates stay explicit. |
| 1.30 | 12 December 2026 | Recorded the native walkthrough: retain the underlying timeline/reminders/Notes and useful selected context; add double-click edit/create, wheel panning, day arrows/calendar and read-first reminder markers. Reopen header/pill hierarchy, actionable due visibility, safe Quit, selected-detail placement, marker density and weekly discoverability for design review. Reduce the oversized Notes create action; hold the left/right pane swap. No runtime layout or interaction changes made by this revision. |

For future changes, update the affected requirement and its status, resolve or add the relevant open decision, revise the affected validation scenario and add a brief revision entry. If a prototype temporarily diverges, label the experiment and its intended test rather than silently changing the governing rule.
