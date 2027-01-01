using System.Diagnostics;
using System.IO;
using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;

namespace EduCast.Studio;

internal sealed record RecordingProfile(string Label, int Width, int Height, int Fps = 15)
{
    internal static readonly RecordingProfile[] Options =
    [
        new("720p · 15 fps", 1280, 720), new("1080p · 15 fps", 1920, 1080),
        new("720p · 30 fps", 1280, 720, 30), new("1080p · 30 fps", 1920, 1080, 30),
        new("4K UHD · 15 fps (software)", 3840, 2160),
        new("4K UHD · 30 fps (high load)", 3840, 2160, 30)
    ];
}

internal sealed class ProgramVideoRenderer(RecordingProfile profile)
{
    private readonly ProgramSurface surface = new();
    private readonly byte[] pixels = new byte[profile.Width * profile.Height * 4];
    private StudioFrame? previous;

    internal byte[] Capture(StudioFrame frame)
    {
        if (frame == previous)
            return pixels;
        surface.Present(frame.Board);
        surface.PresentInk(frame.LiveInk);
        surface.PresentLayers(frame.Layers);
        surface.SetMotionTime(frame.MotionTime);
        var size = new Size(BoardSurface.BoardWidth, BoardSurface.BoardHeight);
        surface.Measure(size);
        surface.Arrange(new Rect(size));
        surface.UpdateLayout();

        var dpi = 96 * profile.Width / BoardSurface.BoardWidth;
        var image = new RenderTargetBitmap(profile.Width, profile.Height, dpi, dpi, PixelFormats.Pbgra32);
        image.Render(surface);
        image.CopyPixels(pixels, profile.Width * 4, 0);
        previous = frame;
        return pixels;
    }
}

internal sealed class ProgramRecording
{
    private readonly Stopwatch time = new();
    private readonly object gate = new();
    private RecordingSegment segment;
    private TaskCompletionSource<bool>? pending;
    private bool stopped;

    internal ProgramRecording(string ffmpeg, string destination, RecordingProfile profile, Func<Task<byte[]>> capture,
        MicrophoneDevice? microphone = null)
        : this(ffmpeg, destination, profile, capture, microphone is null ? [] :
            ["-f", "dshow", "-audio_buffer_size", "50", "-analyzeduration", "1", "-i", $"audio={microphone.Id}"])
    { }

    internal ProgramRecording(string ffmpeg, string destination, RecordingProfile profile, Func<Task<byte[]>> capture,
        string[] audioInput)
    {
        IncludesAudio = audioInput.Length > 0;
        var folder = Path.GetDirectoryName(destination)!;
        var id = Guid.NewGuid().ToString("N");
        var parts = new List<string>();
        RecordingSegment Start()
        {
            var path = Path.Combine(folder, $"{id}-{parts.Count}.partial.mp4");
            parts.Add(path);
            return new RecordingSegment(ffmpeg, path, profile, capture, audioInput);
        }

        segment = Start();
        time.Start();
        Completion = RunAsync();

        async Task<string> RunAsync()
        {
            try
            {
                while (true)
                {
                    await segment.Completion.ConfigureAwait(false);
                    Task<bool>? decision;
                    lock (gate)
                        decision = pending?.Task;
                    if (decision is null || !await decision.ConfigureAwait(false))
                        break;
                    lock (gate)
                    {
                        if (stopped)
                            break;
                        segment = Start();
                        pending = null;
                        time.Start();
                    }
                }
                if (parts.Count == 1)
                    File.Move(parts[0], destination, overwrite: true);
                else
                    await JoinAsync(ffmpeg, parts, destination).ConfigureAwait(false);
                return destination;
            }
            catch (Exception error) when (parts.Count > 1 || File.Exists(parts[0]))
            {
                throw new IOException($"{error.Message} Recording parts retained in {folder} ({id}).", error);
            }
            finally
            {
                lock (gate)
                {
                    stopped = true;
                    time.Stop();
                }
            }
        }
    }

    internal TimeSpan Elapsed { get { lock (gate) return time.Elapsed; } }
    internal bool IsPaused { get { lock (gate) return pending != null; } }
    internal bool IncludesAudio { get; }
    internal Task<string> Completion { get; }

    internal void Pause()
    {
        lock (gate)
        {
            if (stopped || pending != null)
                return;
            pending = new(TaskCreationOptions.RunContinuationsAsynchronously);
            time.Stop();
            segment.Stop();
        }
    }

    internal void Resume()
    {
        lock (gate)
            pending?.TrySetResult(true);
    }

    internal void Stop()
    {
        lock (gate)
        {
            stopped = true;
            time.Stop();
            pending?.TrySetResult(false);
            segment.Stop();
        }
    }

    private static async Task JoinAsync(string ffmpeg, List<string> parts, string destination)
    {
        // Only generated ASCII basenames go into the concat file.
        var list = parts[0] + ".txt";
        var output = parts[0] + ".joined.mp4";
        try
        {
            await File.WriteAllLinesAsync(list, parts.Select(path => $"file {Path.GetFileName(path)}"));
            using var process = FfmpegMedia.Start(ffmpeg,
                ["-v", "error", "-nostdin", "-n", "-f", "concat", "-auto_convert", "0", "-i", list,
                    "-map", "0", "-c", "copy", output]);
            var errors = process.StandardError.ReadToEndAsync();
            await process.WaitForExitAsync();
            if (process.ExitCode != 0)
                throw new IOException(await errors);
            File.Move(output, destination, overwrite: true);
            foreach (var part in parts)
                Cleanup(part);
        }
        finally
        {
            Cleanup(list);
            Cleanup(output);
        }

        static void Cleanup(string path)
        {
            try { File.Delete(path); }
            catch (Exception error) when (error is IOException or UnauthorizedAccessException) { App.Log(error); }
        }
    }
}

internal sealed class RecordingSegment
{
    private readonly PeriodicTimer ticks;
    private readonly Stopwatch time = Stopwatch.StartNew();

    internal RecordingSegment(string ffmpeg, string partial, RecordingProfile profile, Func<Task<byte[]>> capture,
        string[] audioInput)
    {
        var includesAudio = audioInput.Length > 0;
        string[] videoQueue = includesAudio ? ["-xerror", "-thread_queue_size", "2"] : [];
        string[] inputs = includesAudio ? ["-thread_queue_size", "64", .. audioInput] : [];
        string[] audio = includesAudio
            ? ["-map", "1:a:0", "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "128k",
                "-af", "aresample=async=1000:first_pts=0", "-shortest", "-abort_on", "empty_output_stream"]
            : ["-an"];
        string[] video = string.Equals(Path.GetFileName(ffmpeg), "EduCast.Media.exe", StringComparison.OrdinalIgnoreCase)
            ? ["-c:v", "h264_mf", "-pix_fmt", "nv12", "-scenario", "archive", "-b:v",
                profile.Width >= 3840 ? (profile.Fps == 30 ? "35M" : "20M") : profile.Width >= 1920 ? "8M" : "4M"]
            : ["-c:v", "libx264", "-threads", "4", "-preset", "ultrafast", "-crf", "20", "-pix_fmt", "yuv420p"];
        var process = FfmpegMedia.Start(ffmpeg,
            ["-hide_banner", "-loglevel", "error", "-nostdin", "-n", .. videoQueue,
                "-f", "rawvideo", "-pixel_format", "bgra",
                "-video_size", $"{profile.Width}x{profile.Height}", "-framerate", profile.Fps.ToString(), "-i", "pipe:0",
                .. inputs, "-map", "0:v:0", .. audio,
                .. video,
                "-g", (profile.Fps * 2).ToString(), "-movflags", "+frag_keyframe+empty_moov+default_base_moof", "-f", "mp4", partial], input: true);
        ticks = new PeriodicTimer(TimeSpan.FromSeconds(1d / profile.Fps));
        Completion = Task.Run(() => RecordAsync(process, partial, profile, capture));
    }

    internal Task<string> Completion { get; }
    private volatile bool stopping;

    internal void Stop()
    {
        stopping = true;
        ticks.Dispose();
    }

    private async Task<string> RecordAsync(Process process, string partial,
        RecordingProfile profile, Func<Task<byte[]>> capture)
    {
        var errors = process.StandardError.ReadToEndAsync();
        var input = process.StandardInput.BaseStream;
        try
        {
            long framesWritten = 0;
            do
            {
                var frame = await capture().ConfigureAwait(false);
                if (stopping && framesWritten > 0)
                    break;
                if (frame.Length != profile.Width * profile.Height * 4)
                    throw new InvalidDataException("The encoder received an invalid frame size.");
                var due = (long)(time.Elapsed.TotalSeconds * profile.Fps) + 1;
                var repeats = Math.Max(1, due - framesWritten);
                if (repeats > profile.Fps * 2)
                    throw new IOException("The encoder fell behind. Try a lower recording resolution.");
                using var writeTimeout = new CancellationTokenSource(TimeSpan.FromSeconds(10));
                using var stopIfStalled = writeTimeout.Token.Register(() => FfmpegMedia.Stop(process));
                for (var i = 0L; i < repeats; i++)
                {
                    await input.WriteAsync(frame, writeTimeout.Token).ConfigureAwait(false);
                    framesWritten++;
                }
            }
            while (await ticks.WaitForNextTickAsync().ConfigureAwait(false));

            input.Close();
            using var finalizeTimeout = new CancellationTokenSource(TimeSpan.FromSeconds(12));
            await process.WaitForExitAsync(finalizeTimeout.Token).ConfigureAwait(false);
            if (process.ExitCode != 0)
                throw new IOException("FFmpeg exited with an error.");

            return partial;
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException or OperationCanceledException)
        {
            FfmpegMedia.Stop(process);
            var detail = (await errors.ConfigureAwait(false)).Trim();
            var recovery = File.Exists(partial) ? $" Partial recording: {partial}" : "";
            throw new IOException($"Recording could not be completed. {error.Message} {detail}{recovery}".Trim(), error);
        }
        finally
        {
            time.Stop();
            ticks.Dispose();
            FfmpegMedia.Stop(process);
            process.Dispose();
        }
    }
}
