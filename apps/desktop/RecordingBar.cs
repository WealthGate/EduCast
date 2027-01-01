using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;

namespace EduCast.Studio;

internal sealed class RecordingBar : Window
{
    private readonly TextBlock status = new()
    {
        Foreground = Brushes.White,
        VerticalAlignment = VerticalAlignment.Center,
        Margin = new Thickness(8, 0, 10, 0),
        Cursor = Cursors.SizeAll,
        ToolTip = "Drag to move recording controls"
    };
    private readonly Button toggle = new() { MinWidth = 78 };
    private readonly Button stop = new() { Content = "Stop", ToolTip = "Finish and save recording" };

    internal RecordingBar(ProgramRecording job, RoutedEventHandler togglePause, Action finish)
    {
        Title = "EduCast recording";
        WindowStyle = WindowStyle.None;
        ResizeMode = ResizeMode.NoResize;
        SizeToContent = SizeToContent.WidthAndHeight;
        ShowActivated = false;
        ShowInTaskbar = false;
        Topmost = true;
        Background = new SolidColorBrush(Color.FromRgb(45, 32, 76));
        var hide = new Button { Content = "×", ToolTip = "Hide controls and use the teacher toolbar" };
        hide.Click += (_, _) => Close();
        Content = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            Margin = new Thickness(4),
            Children = { status, toggle, stop, hide }
        };
        status.MouseLeftButtonDown += (_, _) => DragMove();
        toggle.Click += togglePause;
        stop.Click += (_, _) => finish();
        Refresh(job);
    }

    internal void Refresh(ProgramRecording job)
    {
        var paused = job.IsPaused;
        status.Text = $@"⠿  {(paused ? "Paused" : "● REC")}  {job.Elapsed:hh\:mm\:ss}";
        toggle.Content = paused ? "Resume" : "Pause";
    }
}
