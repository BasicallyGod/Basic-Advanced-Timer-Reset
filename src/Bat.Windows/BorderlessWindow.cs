using System.Runtime.InteropServices;

namespace Bat.Windows;

// Native behaviour for BAT's own window only; content controls stay in the web UI.
internal class BorderlessWindow : Form
{
    protected bool AllowEdgeResize { get; set; } = true;
    public BorderlessWindow()
    {
        FormBorderStyle = FormBorderStyle.None;
        Padding = new(5);
        BackColor = Color.FromArgb(220, 227, 216);
        AccessibleName = "BAT workspace";
    }
    protected override CreateParams CreateParams
    {
        get { var p = base.CreateParams; p.Style |= 0x00040000 | 0x00020000 | 0x00010000; return p; }
    }
    protected override void WndProc(ref Message m)
    {
        // Keep the sizing frame's OS behaviour without its caption or standard buttons.
        if (m.Msg == 0x0083 && m.WParam != IntPtr.Zero) { m.Result = IntPtr.Zero; return; }
        base.WndProc(ref m);
        if (m.Msg != 0x0084 || !AllowEdgeResize || WindowState != FormWindowState.Normal) return;
        var point = PointToClient(new Point(unchecked((short)(m.LParam.ToInt64() & 0xffff)), unchecked((short)((m.LParam.ToInt64() >> 16) & 0xffff))));
        var edge = Math.Max(5, (int)Math.Round(5 * DeviceDpi / 96d));
        var left = point.X < edge; var right = point.X >= ClientSize.Width - edge;
        var top = point.Y < edge; var bottom = point.Y >= ClientSize.Height - edge;
        m.Result = (IntPtr)(top ? left ? 13 : right ? 14 : 12 : bottom ? left ? 16 : right ? 17 : 15 : left ? 10 : right ? 11 : 1);
    }
    protected void BeginKeyboardMove() { ReleaseCapture(); SendMessage(Handle, 0x0112, (IntPtr)0xF010, IntPtr.Zero); }
    protected void ToggleExpanded()
    {
        MaximizedBounds = Screen.FromHandle(Handle).WorkingArea;
        WindowState = WindowState == FormWindowState.Maximized ? FormWindowState.Normal : FormWindowState.Maximized;
    }
    [DllImport("user32.dll")] private static extern bool ReleaseCapture();
    [DllImport("user32.dll")] private static extern IntPtr SendMessage(IntPtr window, int message, IntPtr wParam, IntPtr lParam);
}
