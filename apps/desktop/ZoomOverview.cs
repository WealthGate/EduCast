using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Input;
using System.Windows.Media;

namespace EduCast.Studio;

internal sealed class ZoomOptions : StackPanel
{
    internal ComboBox Speed { get; } = new()
    {
        ItemsSource = new[] { "Slow", "Normal", "Fast" }, SelectedIndex = 1, MinWidth = 88,
        ToolTip = "Zoom and pan speed"
    };
    internal CheckBox Follow { get; } = new()
    {
        Content = "Follow mouse", Margin = new Thickness(6, 0, 4, 0),
        VerticalAlignment = VerticalAlignment.Center,
        ToolTip = "Pan smoothly as you move the mouse across the zoomed view or the overview"
    };
    internal double Duration => Speed.SelectedIndex switch { 0 => 1050, 2 => 320, _ => 620 };

    public ZoomOptions()
    {
        Orientation = Orientation.Horizontal;
        AutomationProperties.SetName(Speed, "Zoom and pan speed");
        Children.Add(new TextBlock
        {
            Text = "Speed", VerticalAlignment = VerticalAlignment.Center, Margin = new Thickness(4, 0, 4, 0)
        });
        Children.Add(Speed);
        Children.Add(Follow);
    }

    internal void Share(ZoomOptions board)
    {
        Speed.SetBinding(ComboBox.SelectedIndexProperty, new Binding(nameof(ComboBox.SelectedIndex))
        {
            Source = board.Speed, Mode = BindingMode.TwoWay
        });
        Follow.SetBinding(CheckBox.IsCheckedProperty, new Binding(nameof(CheckBox.IsChecked))
        {
            Source = board.Follow, Mode = BindingMode.TwoWay
        });
    }
}

// A sibling of the transformed content, never part of the source capture or Program.
internal sealed class ZoomOverview : FrameworkElement
{
    private readonly VisualBrush preview = new() { Stretch = Stretch.Fill, AutoLayoutContent = false };
    private static readonly Pen Edge = new(Brushes.MidnightBlue, 3);
    private static readonly Pen Highlight = new(Brushes.Aqua, 2);
    private CanvasView view = CanvasView.Fit;
    internal event Action<Point, bool>? Navigate;

    public ZoomOverview()
    {
        HorizontalAlignment = HorizontalAlignment.Right;
        VerticalAlignment = VerticalAlignment.Bottom;
        Margin = new Thickness(8);
        Cursor = Cursors.Cross;
        Visibility = Visibility.Collapsed;
        ToolTip = "Full view · Click or drag to frame an area. Right-click to move this overview.";
        MouseLeftButtonDown += (_, e) =>
        {
            if (CaptureMouse()) Move(e, false);
            e.Handled = true;
        };
        MouseLeftButtonUp += (_, e) =>
        {
            if (IsMouseCaptured) ReleaseMouseCapture();
            e.Handled = true;
        };
        MouseMove += (_, e) => Move(e, true);
        MouseRightButtonDown += (_, e) =>
        {
            HorizontalAlignment = HorizontalAlignment == HorizontalAlignment.Right
                ? HorizontalAlignment.Left : HorizontalAlignment.Right;
            e.Handled = true;
        };
    }

    private void Move(MouseEventArgs e, bool continuous)
    {
        if (ActualWidth <= 0 || ActualHeight <= 0) return;
        var p = e.GetPosition(this);
        Navigate?.Invoke(new Point(Math.Clamp(p.X / ActualWidth, 0, 1),
            Math.Clamp(p.Y / ActualHeight, 0, 1)), continuous);
    }

    internal void ShowView(CanvasView next, FrameworkElement full, Size size)
    {
        view = next;
        if (next.Scale <= 1)
        {
            Visibility = Visibility.Collapsed;
            preview.Visual = null;
            return;
        }
        Width = Math.Min(208, Math.Min(size.Width, size.Height * 16 / 9) * .26);
        Height = Width * 9 / 16;
        preview.Visual = full;
        preview.ViewboxUnits = BrushMappingMode.Absolute;
        preview.Viewbox = new Rect(size);
        Visibility = Visibility.Visible;
        InvalidateVisual();
    }

    protected override void OnRender(DrawingContext dc)
    {
        var area = new Rect(RenderSize);
        dc.DrawRectangle(Brushes.White, Edge, area);
        dc.DrawRectangle(preview, null, area);
        var crop = new Rect(-view.X * ActualWidth / view.Scale, -view.Y * ActualHeight / view.Scale,
            ActualWidth / view.Scale, ActualHeight / view.Scale);
        dc.DrawRectangle(null, Edge, crop);
        dc.DrawRectangle(null, Highlight, crop);
    }
}
