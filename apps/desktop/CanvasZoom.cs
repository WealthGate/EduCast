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

    public CanvasView Bounded() => new(Scale, Math.Clamp(X, 1 - Scale, 0), Math.Clamp(Y, 1 - Scale, 0));
    public Matrix MatrixFor(double width, double height) => new(Scale, 0, 0, Scale, X * width, Y * height);
}

internal sealed class CanvasZoom
{
    private readonly FrameworkElement viewport;
    private readonly MatrixTransform transform = new();
    private readonly Button fit, pan;
    private readonly FrameworkElement content;
    private MouseButton dragButton;
    public bool Panning { get; private set; }
    private readonly Action changed;
    private readonly Stopwatch animation = new();
    private CanvasView start, target = CanvasView.Fit;
    private Point? drag;
    public CanvasView Current { get; private set; } = CanvasView.Fit;

    public CanvasZoom(FrameworkElement viewport, FrameworkElement content, Button pan, Button minus, Button fit,
        Button plus, Action changed)
    {
        this.viewport = viewport;
        this.fit = fit;
        this.pan = pan;
        this.content = content;
        pan.ToolTip = "Zoom in, drag with the left button and use the wheel. Click again or press Esc to exit.";
        pan.Click += (_, _) =>
        {
            if (Panning) Reset();
            else
            {
                SetPanning(true);
                if (Current.Scale == 1) Zoom(2, new Point(.5, .5));
            }
        };
        this.changed = changed;
        content.RenderTransform = transform;
        viewport.SizeChanged += (_, _) => UpdateMatrix();
        viewport.Unloaded += (_, _) => Stop();
        viewport.PreviewMouseWheel += (_, e) =>
        {
            if (!Panning && !Keyboard.Modifiers.HasFlag(ModifierKeys.Control)) return;
            e.Handled = true;
            if (drag is null && Mouse.Captured is null)
                Zoom(Math.Pow(1.3, e.Delta / 120d), Position(e));
        };
        viewport.PreviewMouseDown += (_, e) =>
        {
            if ((e.ChangedButton != MouseButton.Middle && !(Panning && e.ChangedButton == MouseButton.Left)) || Current.Scale <= 1 || Mouse.Captured is not null ||
                !viewport.CaptureMouse()) return;
            Stop();
            dragButton = e.ChangedButton;
            drag = Position(e);
            start = Current;
            viewport.Cursor = Cursors.ScrollAll;
            e.Handled = true;
        };
        viewport.PreviewMouseMove += (_, e) =>
        {
            if (drag is not { } origin) return;
            var delta = Position(e) - origin;
            target = new CanvasView(start.Scale, start.X + delta.X, start.Y + delta.Y).Bounded();
            Apply(target);
            e.Handled = true;
        };
        viewport.PreviewMouseUp += (_, e) =>
        {
            if (drag is null || e.ChangedButton != dragButton) return;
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

    private void SetPanning(bool enabled)
    {
        Panning = enabled;
        content.IsHitTestVisible = !enabled;
        pan.Content = enabled ? "Exit zoom" : "Zoom & pan";
        if (enabled) viewport.Cursor = Cursors.ScrollAll;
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

    private void Zoom(double factor, Point anchor)
    {
        var scale = target.Scale * factor;
        if (scale <= 1 && Panning) SetPanning(false);
        var next = Current.At(scale, anchor);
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
        double t = animation.Elapsed.TotalMilliseconds / 220;
        if (t >= 1)
        {
            var end = target;
            Stop();
            Apply(end);
            return;
        }
        var weight = 1 - Math.Pow(1 - t, 3);
        double Mix(double a, double b) => a + (b - a) * weight;
        Apply(new CanvasView(Mix(start.Scale, target.Scale), Mix(start.X, target.X), Mix(start.Y, target.Y)));
    }

    private void Stop()
    {
        if (animation.IsRunning) CompositionTarget.Rendering -= Tick;
        animation.Reset();
        target = Current;
    }

    private void UpdateMatrix() => transform.Matrix = Current.MatrixFor(viewport.ActualWidth, viewport.ActualHeight);

    private void Apply(CanvasView view)
    {
        Current = view;
        if (!animation.IsRunning) target = view;
        UpdateMatrix();
        var label = view.Scale == 1 ? "Fit" : $"{view.Scale:P0}";
        if (!Equals(fit.Content, label)) fit.Content = label;
        changed();
    }
}
