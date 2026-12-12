using System.Runtime.InteropServices;
using System.Text.Json;
using Bat.Application;
using Bat.Persistence;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Bat.Windows;

internal static class Program
{
    [STAThread] static void Main(string[] args)
    {
        System.Windows.Forms.Application.SetHighDpiMode(HighDpiMode.PerMonitorV2);
        System.Windows.Forms.Application.EnableVisualStyles();
        var i = Array.IndexOf(args, "--data-dir");
        var directory = Path.GetFullPath(i >= 0 && args.Length > i + 1 ? args[i + 1] : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "BAT.Reset.Development"));
        var key = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(Path.TrimEndingDirectorySeparator(directory).ToUpperInvariant())))[..16];
        using var instance = new Mutex(true, "Local\\BAT.Reset.Development." + key, out var owns);
        if (!owns) { MessageBox.Show("This development workspace is already open.", "BAT Reset"); return; }
        try { System.Windows.Forms.Application.Run(new WorkspaceWindow(directory)); }
        catch (Exception e) { MessageBox.Show("BAT could not open the development workspace. Files are preserved.\n\n" + e.Message, "BAT Reset", MessageBoxButtons.OK, MessageBoxIcon.Error); }
        finally { instance.ReleaseMutex(); }
    }
}

internal sealed class WorkspaceWindow : BorderlessWindow
{
    private const string Origin = "https://bat.local";
    private readonly WebView2 web = new() { Dock = DockStyle.Fill };
    private readonly WorkspaceService service;
    private readonly System.Windows.Forms.Timer tick = new() { Interval = 1000 };
    private readonly NotifyIcon tray;
    private Rectangle workspaceBounds;
    private FormWindowState workspaceWindowState = FormWindowState.Normal;
    private bool compactMode;
    private int ticks;
    private bool ready, quitting, quitApproved;
    private string? pendingCapture;
    private readonly string directory;
    public WorkspaceWindow(string directory)
    {
        this.directory = directory; service = new(new DevelopmentStore(directory));
        Text = "BAT Reset — development"; ClientSize = new(900, 620); MinimumSize = new(420, 500);
        AutoScaleDimensions = new(96, 96); AutoScaleMode = AutoScaleMode.Dpi;
        Controls.Add(web);
        ResizeEnd += (_, _) => WriteLayoutDiagnostics();
        workspaceBounds = Bounds;
        var menu = new ContextMenuStrip(); menu.Items.Add("Open BAT", null, (_, _) => ActivateWorkspace());
        menu.Items.Add("New reminder", null, (_, _) => OpenCapture("reminder"));
        menu.Items.Add("Quick note", null, (_, _) => OpenCapture("note"));
        menu.Items.Add("Quit BAT", null, (_, _) => RequestQuit());
        tray = new() { Icon = SystemIcons.Application, Text = "BAT Reset development", Visible = true, ContextMenuStrip = menu };
        tray.DoubleClick += (_, _) => ActivateWorkspace();
        Load += async (_, _) => await Initialise();
        tick.Tick += async (_, _) =>
        {
            if (++ticks % 15 == 0) { try { service.Checkpoint(); } catch (Exception e) { await Event("storageError", e.Message); } }
            await Event("clock", service.Read());
        };
        FormClosing += (_, e) =>
        {
            quitting = true;
            if (quitApproved || !ready) return;
            e.Cancel = true; _ = Event("prepareQuit", true);
        };
        FormClosed += (_, _) => { tick.Dispose(); tray.Dispose(); UnregisterHotKey(Handle, 1); UnregisterHotKey(Handle, 2); };
    }
    private async Task Initialise()
    {
        try
        {
            var environment = await CoreWebView2Environment.CreateAsync(null, Path.Combine(directory, "webview-profile"));
            await web.EnsureCoreWebView2Async(environment);
            var core = web.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping("bat.local", Path.Combine(AppContext.BaseDirectory, "Ui"), CoreWebView2HostResourceAccessKind.DenyCors);
            core.Settings.AreDefaultScriptDialogsEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsNonClientRegionSupportEnabled = true;
            core.NavigationStarting += (_, e) => { if (e.Uri != Origin + "/index.html") e.Cancel = true; };
            core.NewWindowRequested += (_, e) => e.Handled = true;
            core.PermissionRequested += (_, e) => e.State = CoreWebView2PermissionState.Deny;
            core.ProcessFailed += async (_, _) => await Event("storageError", "The writing view stopped. Keep BAT open; restart the view after recovering your draft.");
            core.WebMessageReceived += async (_, e) =>
            {
                if (e.Source != Origin + "/index.html") return;
                try
                {
                    var raw = e.WebMessageAsJson;
                    if (raw.Length > 2_100_000) throw new JsonException("Command too large.");
                    var request = JsonSerializer.Deserialize<Request>(raw, WorkspaceService.Json) ?? throw new JsonException("Empty command.");
                    if (request.Type == "host.ready") { ready = true; await Event("state", service.Read()); await Event("sampleWorkspace", File.Exists(Path.Combine(directory, "demo-workspace"))); if (pendingCapture is not null) { await Event("capture", pendingCapture); pendingCapture = null; } return; }
                    if (request.Type == "host.hide") { ShowPill(); return; }
                    if (request.Type == "host.quit") { RequestQuit(); return; }
                    if (request.Type == "host.layout") { SetLayout(request.Payload.GetProperty("mode").GetString() ?? "main", request.Payload.TryGetProperty("height", out var height) ? height.GetInt32() : null); return; }
                    if (request.Type == "host.move") { BeginKeyboardMove(); return; }
                    if (request.Type == "host.minimise") { WindowState = FormWindowState.Minimized; return; }
                    if (request.Type == "host.expand") { if (compactMode) ActivateWorkspace(); ToggleExpanded(); WriteLayoutDiagnostics(); return; }
                    if (request.Type == "host.copy-week")
                    {
                        var text = service.WeekText(request.Payload.GetProperty("day").GetString() ?? "");
                        try { Clipboard.SetText(text); await Event("reply", new Reply(request.RequestId, true, service.Read())); }
                        catch (ExternalException) { await Event("reply", new Reply(request.RequestId, false, service.Read(), "Clipboard is busy. Try copying again.")); } return;
                    }
                    if (request.Type == "host.focus") { web.Focus(); await Event("reply", new Reply(request.RequestId, true, service.Read())); return; }
                    if (request.Type == "host.resize")
                    {
                        var width = ClientSize.Width * 96d / DeviceDpi;
                        ClientSize = new((int)Math.Round((width > 700 ? 600 : width > 450 ? 420 : 1100) * DeviceDpi / 96d), ClientSize.Height);
                        return;
                    }
                    if (request.Type == "host.quitReady")
                    {
                        if (!quitting) return;
                        if (!request.Payload.GetProperty("ok").GetBoolean()) { quitting = false; ActivateWorkspace(); return; }
                        try { service.Checkpoint(); quitApproved = true; Close(); }
                        catch (Exception ex) { quitting = false; ActivateWorkspace(); await Event("storageError", "Recording checkpoint was not saved. Retry before quitting. " + ex.Message); }
                        return;
                    }
                    var reply = service.Execute(request); await Event("reply", reply);
                }
                catch (Exception ex) when (ex is JsonException or InvalidOperationException) { await Event("storageError", ex.Message); }
            };
            web.Source = new(Origin + "/index.html");
            var note = RegisterHotKey(Handle, 1, 0x4003, 0x4E);
            var reminder = RegisterHotKey(Handle, 2, 0x4003, 0x52);
            if (!note || !reminder) tray.ShowBalloonTip(3000, "BAT shortcuts", "A capture shortcut is in use. Use the pill or tray capture actions.", ToolTipIcon.Info);
            tick.Start();
            WriteLayoutDiagnostics();
        }
        catch (Exception ex) { MessageBox.Show("Unable to start the BAT view.\n" + ex.Message); quitting = true; Close(); }
    }
    private Task Event(string type, object payload)
    {
        if (ready && !web.IsDisposed) web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new { type, payload }, WorkspaceService.Json));
        return Task.CompletedTask;
    }
    private void WriteLayoutDiagnostics()
    {
        try
        {
            File.WriteAllText(Path.Combine(directory, "layout-diagnostics.json"), JsonSerializer.Serialize(new
            {
                DeviceDpi, ClientSize.Width, ClientSize.Height, Visible,
                CompactMode = compactMode, Borderless = FormBorderStyle == FormBorderStyle.None, WindowState = WindowState.ToString(), Bounds,
                Screens = Screen.AllScreens.Select(s => new { s.Bounds, s.WorkingArea })
            }));
        }
        catch (IOException) { /* Diagnostics must not interrupt capture. */ }
        catch (UnauthorizedAccessException) { }
    }
    private void ActivateWorkspace()
    {
        if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal;
        SetLayout("main");
        _ = Event("windowMode", "main");
        // Clamp restored geometry to the current monitor's work area after a display is removed.
        var area = Screen.FromPoint(Cursor.Position).WorkingArea;
        if (!Screen.AllScreens.Any(s => s.WorkingArea.IntersectsWith(Bounds))) Location = area.Location;
        Show(); Activate(); web.Focus();
        WriteLayoutDiagnostics();
    }
    private void ShowPill() { SetLayout("pill"); _ = Event("windowMode", "pill"); }
    private void RequestQuit() { quitting = true; Close(); }
    private void OpenCapture(string kind)
    {
        if (kind == "note") ActivateWorkspace();
        else { Show(); if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal; Activate(); web.Focus(); }
        if (!ready) pendingCapture = kind; else _ = Event("capture", kind);
    }
    private void SetLayout(string mode, int? requestedHeight = null)
    {
        if (mode is not ("main" or "pill" or "drawer" or "tracking")) throw new InvalidOperationException("Unknown window layout.");
        var scale = DeviceDpi / 96d;
        if (mode == "main")
        {
            if (compactMode) { compactMode = false; MinimumSize = new((int)(420 * scale), (int)(500 * scale)); Bounds = workspaceBounds; WindowState = workspaceWindowState; }
            TopMost = false;
        }
        else
        {
            if (!compactMode) { workspaceWindowState = WindowState == FormWindowState.Maximized ? FormWindowState.Maximized : FormWindowState.Normal; workspaceBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds; WindowState = FormWindowState.Normal; compactMode = true; }
            MinimumSize = new((int)(300 * scale), (int)(54 * scale)); TopMost = true;
            var height = Math.Clamp(requestedHeight ?? (mode == "drawer" ? 570 : mode == "tracking" ? 150 : 84), 54, 850);
            Size = new((int)(420 * scale), Math.Min(Screen.FromRectangle(Bounds).WorkingArea.Height, (int)(height * scale)));
        }
        var area = Screen.FromRectangle(Bounds).WorkingArea;
        if (WindowState == FormWindowState.Normal) Location = new(Math.Clamp(Left, area.Left, Math.Max(area.Left, area.Right - Width)), Math.Clamp(Top, area.Top, Math.Max(area.Top, area.Bottom - Height)));
        AllowEdgeResize = !compactMode; WriteLayoutDiagnostics();
    }
    protected override void WndProc(ref Message m)
    {
        if (m.Msg == 0x0312) OpenCapture(m.WParam.ToInt32() == 1 ? "note" : "reminder");
        base.WndProc(ref m);
    }
    [DllImport("user32.dll")] private static extern bool RegisterHotKey(IntPtr window, int id, uint modifiers, uint key);
    [DllImport("user32.dll")] private static extern bool UnregisterHotKey(IntPtr window, int id);
}
