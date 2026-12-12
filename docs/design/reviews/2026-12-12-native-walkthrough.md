# Native walkthrough: access, attention and timeline space

12 December 2026. User feedback while exploring the saved-workday Windows development build. This records observations and design direction; none of the changes below is implemented by this document. Governing reference: [specification 1.30](../BAT-design-specification.md).

## What is working

- The underlying timeline is a strong base. Selection exposes useful account, time/credited-time context and Edit, Link note and New note actions. Retain those capabilities.
- Reminder scheduling works well; notification visibility and the route into reminder details need attention.
- Recent notes and Notes writing/retrieval received positive feedback. Avoid broad Notes restructuring before the visual direction is reviewed.
- Time/Notes navigation at the upper left makes sense. Direct reminder and quick-note capture remain useful.

## Clear interaction directions

| Feedback | Direction to implement after review | Requirements |
| --- | --- | --- |
| The due count is easy to miss and does nothing when clicked. | Make due state recognisable as reminder attention and let it open the outstanding queue. Its count and list must agree. This is separate from implementing real Windows notification delivery. | R03/R11/R12/R15 |
| Add time is reachable only through its button. | Double-click empty timeline space to open the existing Add time form with the clicked day/time. Double-click an existing block to edit it. Single-click retains inspection; no gesture silently commits a record. | R06/R08/R10 |
| The wheel cannot move through the timeline. | Support wheel panning as well as zoom. Preserve the time anchor and selection; do not intercept the reminder's hour/minute adjustment or unrelated page scrolling. Exact modifiers/sensitivity remain to test. | R10/R29; O09 |
| The day picker requires too many steps. | Previous/next arrows beside a readable date; clicking the date opens a calendar for a specific day. Retain native/keyboard access and boundary handling. | R10/R29 |
| A reminder dot immediately asks to move it before the user has read it. | First show the reminder action, account and due time, then offer explicit Move/Done and any existing note link. Cluster selection first reveals the individual items. Opening detail must not change its due time. | R02/R11/R13–R15 |
| Start note is oversized. | Use a smaller, discoverable create action while preserving direct full-editor capture and the current writing space. | R05/R16/R18 |

Gesture duration defaults, snapping, editing keyboard equivalents and touch access remain implementation details, not decisions implied by double-click. Use the same commands and stable records as the explicit buttons.

## Composition to reconsider together

| Area | User observation | Next comparison |
| --- | --- | --- |
| Header clock and identity | The top-right clock feels isolated; the BAT wordmark is unnecessary. The whole upper region needs a revisit. | Integrate the live clock into a useful desktop control surface. Compare omitting the workspace wordmark. Keep a broad drag region and accessible app identity; the user has not asked to remove the clock or product character. |
| Action hierarchy | Reminder, Quick note, recording, pill, window menu and Quit feel like an arbitrary sequence. | Separate workspace navigation, frequent capture, optional recording and occasional window actions. Keep quick reminders direct and urgent writing independent. Exact grouping, labels and positions need a visual comparison. |
| Quit | The exposed button is too easy to hit. | Keep a deliberate, discoverable exit outside routine capture targets; preserve keyboard exit and the save/checkpoint/failure gate. A confirmation dialog is not prescribed. |
| Pill | It feels large, unattractive and awkward. | Review it alongside the full workspace, with a clear live readout, reminder attention, useful capture and an understandable return. Preserve drafts and attached expansion. Size and appearance are open. |
| Timeline labels and reminder strip | Work plus the bell lane label feels redundant; the reminder strip uses too much height. | Remove redundant visible lane labels while preserving accessibility. Compare reminder points integrated into the shared axis/edge, preserving their exact positions and a bounded list. This does not merge reminder records into work blocks. |
| Work-block readability | Blocks are small and text is heavily truncated. | Reclaim timeline space, improve block height/content and retain zoom/full selected context. Height alone cannot make a very short interval wide enough for full text; dense examples must be tested. |
| Selected-block context | The information is useful but looks detached in blank space beneath the timeline. | Give selection a visibly connected inspector/detail region. Placement and expansion are open; retain Edit/Link note/New note and raw versus credited time. |
| Weekly handoff | The Week action beside zoom is barely noticed. | Make review/handoff identifiable as an occasional destination, distinct from zoom and frequent capture. No final label, icon or location selected. |

## Explicitly held

The suggestion to put Notes on the left and Reminders on the right is tentative. Do not swap them yet. Stacked layouts still prioritise reminders above recent work/notes. Notes itself remains a strong base; the oversized create action is not permission to redesign its library/editor.

This review changes no accounting, meeting treatment, storage, recurrence or note-link policy. Reliable background Windows alerts remain an implementation gate; making a due indicator clickable alone does not establish notification delivery.

## Smallest next design exercise

Review two compositions of the same existing capabilities, each showing the full workspace and its related pill at wide and narrow sizes. Use a populated day, several due reminders, an overlapping meeting and a selected short block. One may group frequent capture in a compact workspace bar; another may use a stronger live clock/attention area with attached capture. These are comparison hypotheses, not approved arrangements.

Walk through opening BAT, reading a due reminder, moving it accurately, double-clicking to add/edit time, capturing a note while recording, changing day, finding the weekly handoff, returning to the pill and deliberately quitting. Compare action clarity, readable work, compact space and retained context. Choose a composition before making major header/pill changes; avoid accumulating isolated toolbar patches.
