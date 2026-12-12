# Verification

The three browser scenarios preserve the existing prototype regression checks: dashboard and meetings, time entry/accounting experiments, and Notes editing/retrieval. Run after building the fragments. See the root README for browser installation.

Screenshots go to ignored `artifacts/prototypes/`. These checks cover fictional data and a simulated clock; they do not prove native operation. Timing policy experiments remain open in O01 even when their browser checks pass.

The [native Notes experiment](../experiments/native-notes/README.md) adds nine executable persistence/identity/Core-clock checks through `./tools/native-notes.ps1 check`. `npm run test:native-editor` checks the embedded editor's rendering, list/link edits, undo and document context. Its browser component checks remain separate from the native focus/accessibility findings in the feasibility report.

The Windows development frame now has 35 executable service checks in `Bat.Frame.Checks`, covering durable acknowledgements, recovery/Core recording, manual work and meeting identity, union/equal-account credit, planned accrual, note links, exact reminder move/completion/Undo, calendar boundaries and weekly handoff. Run with the pinned local .NET SDK using `dotnet run --project tests/Bat.Frame.Checks/Bat.Frame.Checks.csproj`. These checks use isolated stores and injected clocks; they do not establish legacy database migration or physical display/accessibility acceptance.

`npm run test:frame` checks the packaged UI against a mocked bridge, including work saves/conversion, searchable links/return navigation, week copying, reminder move/completion/Undo and narrow layouts. Its ledger is a layout fixture; C# service checks establish accounting. The earlier imported desktop test assembly remains separate from these reset checks.
