# Interactive design references

Run `npm start` from the repository root (Node 22 or later): it builds the references and serves them at http://127.0.0.1:4173/. Start with **Working day**: it is the integrated experience, including the Notes workspace. **Time entry** and **Notes library** are focused experiments. `npm run build:prototypes` then `npm run preview` does the same in two steps; the built pages in `prototypes/generated/` also open directly from disk. The server binds only to 127.0.0.1. All editor and icon assets are local. Generated HTML stays out of source control.

| Reference | Explore |
| --- | --- |
| Working day | Timeline, meetings, bounded reminder queue, recent work and links to Notes. |
| Time entry | Unified Add time, past/future inference, placement preview and allowed shared time and proposed interruption handling. Use the separate preview clock to advance time. |
| Notes library | Direct writing, account home/related routes, nested tags, body search and note links. |
| Connected pill and dashboard | Clock with optional recording controls, an attached reminder drawer, independent Quick note and recognisable recent-note previews. Click BAT to tuck away/restore the workspace. |

The wrappers supply a minimal host-state adapter, held in memory until the page is reloaded. They do not provide durable autosave. The editor and clock are design references; native integration, storage, global shortcuts, notifications, timeline range animation and direct block dragging remain unproven.

Run `npm run test:gadget` for the connected comparison's capture, hour/minute wheel, midnight rollover, retained drafts, Notes reopening, recording-context continuity, responsive and reduced-motion checks. Its clock is fixed to the fictional working day; the optional elapsed readout is a presentation simulation and does not create recorded ledger blocks. Desktop attachment, other-app/global focus and monitor behaviour still require native testing. This comparison leaves the earlier references intact and does not select the final pill design.

The canonical design specification takes precedence over these experiments. In particular, overlap is allowed and shared elapsed minutes are split equally between accounts by default. Pause/remainder mechanics, optional destructive replacement and credit-override controls remain open. The current browser references show default credit; editable allocation and authoritative C# credit integration are W02 work. Run `node tests/check-shared-time.cjs` for interval/account reconciliation checks. The dashboard and Notes entry routes also predate the latest quick-reminder hierarchy decision (O11).

The selected sources were imported from the design discussion on 21 November 2026. Build scripts now resolve files relative to this repository. TOAST UI Editor 3.2.2 and Lucide 1.8.0 are prototype dependencies, not a decision about the native editor or icon framework. Their notices are in `vendor/` and the root third-party notice.

The working-day reference follows specification 1.13: Work and Reminders lanes with meetings inside Work, zoom (+/- buttons, Ctrl+wheel or pinch, drag or arrow keys to pan, 0 for the whole day), a Meeting option in Add time with Count as work or Reservation until logged, optional descriptions, a quick reminder in the pill, a live clock, overlapping work is allowed (shared minutes count once and are credited equally between accounts, with an adjustable share), meetings and ordinary blocks share one editor, and the whole day reaches the latest reminder; a pill menu (collapse to the pill, return to the last workspace, and a Quit that asks first), and a blank-page note surface with a grey prompt and floating formatting near the bottom. The time-entry and notes references keep the earlier timeline wording and Add time form. The zoom and meeting flows are new attempts for review (O14–O16), not recoveries of the earlier endorsed prototypes.
