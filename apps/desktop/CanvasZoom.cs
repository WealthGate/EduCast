using System.Diagnostics;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;

namespace EduCast.Studio;

// Store translation as fractions of the fitted viewport so every output uses the same crop.
internal readonly record struct CanvasView(double Scale, double X, double Y)
{
    public static CanvasView Fit => new(1, 0, 0);

    public CanvasView At(double scale, Point anchor)
    {
        scale = Math.Clamp(scale, 1, 5);
        var ratio = scale / Scale;
        return new CanvasView(scale, anchor.X + (X - anchor.X) * ratio,
            anchor.Y + (Y - anchor.Y) * ratio).Bounded();
    }

    public CanvasView CenterOn(Point point) =>
        new CanvasView(Scale, X + .5 - point.X, Y + .5 - point.Y).Bounded();

    public CanvasView Focus(Point point, double scale) => At(scale, point).CenterOn(point);

    public CanvasView Frame(Point point) =>
        new CanvasView(Scale, .5 - Scale * point.X, .5 - Scale * point.Y).Bounded();

    // Anchor each new tracking gesture at the current crop. Both edges remain reachable
    // even when the first zoom targeted a corner or the pointer re-enters from a toolbar.
    public CanvasView Track(Point origin, Point point)
    {
        var limit = 1 - Scale;
        double Offset(double initial, double from, double to) =>
            to == from ? initial : to < from ? initial * to / Math.Max(.001, from)
                : initial + (limit - initial) * (to - from) / Math.Max(.001, 1 - from);
        return new CanvasView(Scale, Offset(X, origin.X, point.X), Offset(Y, origin.Y, point.Y)).Bounded();
    }

    public CanvasView Towards(CanvasView end, double amount) =>
        new(Scale + (end.Scale - Scale) * amount, X + (end.X - X) * amount, Y + (end.Y - Y) * amount);

    public CanvasView Bounded() => new(Scale, Math.Clamp(X, 1 - Scale, 0), Math.Clamp(Y, 1 - Scale, 0));
    public Matrix MatrixFor(double width, double height) => new(Scale, 0, 0, Scale, X * width, Y * height);
}

internal sealed class CanvasZoom
{
    private readonly FrameworkElement viewport;
    private readonly MatrixTransform transform = new();
    private readonly Button fit, pan;
    private readonly Grid content;
    private readonly ZoomOptions options;
    private readonly ZoomOverview overview;
    private Point? trackingOrigin;
    private CanvasView trackingView;
    private double duration;
    private MouseButton dragButton;
    public bool Panning { get; private set; }
    private readonly Action changed;
    private readonly Stopwatch animation = new();
    private CanvasView start, dragStart, target = CanvasView.Fit;
    private Point? drag;
    private bool moved, following;
    public CanvasView Current { get; private set; } = CanvasView.Fit;

    public CanvasZoom(FrameworkElement viewport, Grid content, Button pan, Button minus, Button fit,
        Button plus, ZoomOptions options, ZoomOverview overview, Action changed)
    {
        this.viewport = viewport;
        this.fit = fit;
        this.pan = pan;
        this.options = options;
        this.overview = overview;
        overview.Navigate += (point, continuous) =>
        {
            trackingOrigin = null;
            if (continuous && !overview.IsMouseCaptured && options.Follow.IsChecked != true) return;
            if (target.Scale <= 1 || (continuous && !following && animation.IsRunning && !overview.IsMouseCaptured)) return;
            var destination = target.Frame(point);
            if (continuous) Follow(destination);
            else Animate(destination);
        };
        viewport.MouseLeave += (_, _) => trackingOrigin = null;
        options.Follow.Unchecked += (_, _) => trackingOrigin = null;
        this.content = content;
        pan.ToolTip = "Choose Zoom-n-Pan, then click the area to enlarge. Drag to pan, or press Esc to exit.";
        pan.Click += (_, _) =>
        {
            if (Panning) Reset();
            else SetPanning(true);
        };
        this.changed = changed;
        content.RenderTransform = transform;
        viewport.SizeChanged += (_, _) => UpdateMatrix();
        viewport.Unloaded += (_, _) => Stop();
        viewport.PreviewMouseWheel += (_, e) =>
        {
            if (overview.IsMouseOver) return;
            if (!Panning && !Keyboard.Modifiers.HasFlag(ModifierKeys.Control)) return;
            e.Handled = true;
            if (drag is null && Mouse.Captured is null)
                Zoom(Math.Pow(1.3, e.Delta / 120d), Position(e));
        };
        viewport.PreviewMouseDown += (_, e) =>
        {
            if (overview.IsMouseOver) return;
            var left = Panning && e.ChangedButton == MouseButton.Left;
            if ((!left && (e.ChangedButton != MouseButton.Middle || target.Scale <= 1)) ||
                Mouse.Captured is not null || !viewport.CaptureMouse()) return;
            trackingOrigin = null;
            dragButton = e.ChangedButton;
            drag = Position(e);
            moved = false;
            viewport.Cursor = Cursors.ScrollAll;
            e.Handled = true;
        };
        viewport.PreviewMouseMove += (_, e) =>
        {
            if (drag is not { } origin)
            {
                if (overview.IsMouseOver || Mouse.Captured is not null || e.LeftButton == MouseButtonState.Pressed ||
                    options.Follow.IsChecked != true || Current.Scale <= 1 || target.Scale <= 1 ||
                    (!following && animation.IsRunning))
                {
                    trackingOrigin = null;
                    return;
                }
                var point = Position(e);
                if (trackingOrigin is not { } from)
                {
                    trackingOrigin = point;
                    trackingView = Current;
                }
                else Follow(trackingView.Track(from, point));
                return;
            }
            if (Current.Scale <= 1) return;
            var delta = Position(e) - origin;
            e.Handled = true;
            if (!moved)
            {
                if (Math.Abs(delta.X * viewport.ActualWidth) < SystemParameters.MinimumHorizontalDragDistance &&
                    Math.Abs(delta.Y * viewport.ActualHeight) < SystemParameters.MinimumVerticalDragDistance) return;
                moved = true;
                Stop();
                dragStart = Current;
            }
            var destination = new CanvasView(dragStart.Scale, dragStart.X + delta.X, dragStart.Y + delta.Y).Bounded();
            Follow(destination);
        };
        viewport.PreviewMouseUp += (_, e) =>
        {
            if (drag is null || e.ChangedButton != dragButton) return;
            if (!moved && dragButton == MouseButton.Left)
            {
                Focus(Position(e));
            }
            viewport.ReleaseMouseCapture();
            e.Handled = true;
        };
        viewport.LostMouseCapture += (_, _) =>
        {
            if (drag is null || viewport.IsMouseCaptured) return;
            drag = null;
            if (!Panning) viewport.ClearValue(FrameworkElement.CursorProperty);
        };
        minus.Click += (_, _) => Zoom(1 / 1.3, new Point(.5, .5));
        plus.Click += (_, _) => Zoom(1.3, new Point(.5, .5));
        fit.Click += (_, _) => Reset();
        plus.ToolTip = "Zoom in or Ctrl + wheel at the pointer. Drag with the middle button to pan.";
        minus.ToolTip = "Zoom out";
        fit.ToolTip = "Fit full view (Esc)";
    }

    internal void ResumeTeaching()
    {
        if (Panning) SetPanning(false);
    }

    private void SetPanning(bool enabled)
    {
        Panning = enabled;
        content.IsHitTestVisible = !enabled;
        trackingOrigin = null;
        pan.Content = enabled ? Current.Scale == 1 ? "Click a target" : "Exit zoom" : "Zoom-n-Pan";
        if (enabled) viewport.Cursor = Current.Scale == 1 ? Cursors.Cross : Cursors.ScrollAll;
        else viewport.ClearValue(FrameworkElement.CursorProperty);
    }

    private Point Position(MouseEventArgs e)
    {
        var p = e.GetPosition(viewport);
        return new Point(p.X / Math.Max(1, viewport.ActualWidth), p.Y / Math.Max(1, viewport.ActualHeight));
    }

    public bool Reset(bool immediate = false)
    {
        if (!Panning && Current == CanvasView.Fit && target == Current) return false;
        SetPanning(false);
        if (drag is not null) viewport.ReleaseMouseCapture();
        Stop();
        if (immediate) Apply(CanvasView.Fit);
        else Zoom(0, default);
        return true;
    }

    internal void Focus(Point point)
    {
        Animate(Current.Focus(point, target.Scale <= 1 ? 2 : target.Scale));
    }

    private void Follow(CanvasView destination)
    {
        if (following && animation.IsRunning) target = destination;
        else Animate(destination, follow: true);
    }

    private void Zoom(double factor, Point anchor)
    {
        var scale = target.Scale * factor;
        if (scale <= 1 && Panning) SetPanning(false);
        Animate(Current.At(scale, anchor));
    }

    private void Animate(CanvasView next, bool follow = false)
    {
        if (!follow) trackingOrigin = null;
        duration = options.Duration;
        following = follow;
        Stop();
        start = Current;
        target = next;
        if (next == Current || !SystemParameters.ClientAreaAnimation || !viewport.IsVisible)
        {
            Apply(next);
            return;
        }
        animation.Restart();
        CompositionTarget.Rendering += Tick;
    }

    private void Tick(object? sender, EventArgs e)
    {
        if (following)
        {
            // Exponential smoothing makes drag lag independent of the monitor refresh rate.
            var weight = 1 - Math.Exp(-animation.Elapsed.TotalMilliseconds / (options.Duration * .12));
            animation.Restart();
            var next = Current.Towards(target, weight);
            if (Math.Abs(next.Scale - target.Scale) + Math.Abs(next.X - target.X) + Math.Abs(next.Y - target.Y) > .0001)
            {
                Apply(next);
                return;
            }
        }
        else
        {
            var t = animation.Elapsed.TotalMilliseconds / duration;
            if (t < 1)
            {
                // Ease in and out with zero velocity at both ends.
                Apply(start.Towards(target, t * t * (3 - 2 * t)));
                return;
            }
        }
        var end = target;
        Stop();
        Apply(end);
    }

    private void Stop()
    {
        if (animation.IsRunning) CompositionTarget.Rendering -= Tick;
        animation.Reset();
        target = Current;
    }

    private void UpdateMatrix()
    {
        transform.Matrix = Current.MatrixFor(viewport.ActualWidth, viewport.ActualHeight);
        overview.ShowView(Current, (FrameworkElement)content.Children[0], viewport.RenderSize);
    }

    private void Apply(CanvasView view)
    {
        if (Panning && Current.Scale == 1 && view.Scale > 1)
        {
            pan.Content = "Exit zoom";
            viewport.Cursor = Cursors.ScrollAll;
        }
        Current = view;
        if (!animation.IsRunning) target = view;
        UpdateMatrix();
        var label = view.Scale == 1 ? "Fit" : $"{view.Scale:P0}";
        if (!Equals(fit.Content, label)) fit.Content = label;
        changed();
    }
}
