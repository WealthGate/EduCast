# Teaching sources, cameras, classroom clock, and recording

Built-in subject resources and new instruments start with **Show on Program** selected. In live mode, students can see the activity as soon as the resource loads. Clear the checkbox to hide it.

## Teach from a web page, file, or app window

1. Use **Open…** on the board or **Open file…** in the teaching source window. HTML lessons, PDFs, and supported images open in the teaching browser. Supported audio and video files open in the media player. In the browser address bar you can enter a web address or paste a full file path. Keep supporting files such as scripts and images in the lesson folder.
2. PowerPoint, other Office documents, and OpenDocument files open in the Windows app associated with that format. Windows offers an app picker for other file types. For PowerPoint, start the slide show, then select the slide-show window in EduCast and choose **Preview window**. Refresh the window list if needed. You can also capture a window you already opened. Press **F4** to switch back to the original app for animations, links, and controls. Keep that window restored while sharing.
3. Select **Show on Program** when the preview is ready for students. In manual mode, use **Take preview** to publish the current source and its marks. **Freeze** holds the current picture and **Blackout** hides it.
4. Use the page’s controls directly in **Interact** and after double-clicking an annotation. Clicks on an annotation go to the annotation. Hold **F4** to reach a control underneath it or to use the page while drawing. Select a pen or highlighter icon to draw, or drag from tail to tip with **Draw arrow**. With the eraser active, choose a size and drag across the writing. Annotations stay at their screen position and clear when you open another page or source. They are kept for the current session.
5. Double-click an existing annotation with any tool active, or choose **Select** and draw a box around a group. Then drag inside the outline to move the selection, or drag an edge or corner to resize it. Students see the change as you drag in live mode.
6. Use **← Board** or **Ctrl+Shift+B** to return to the writing board. Use **Resume source** to reopen the same material with its marks. Use **Live updates** when students need to see animations or interactions as they happen. In manual mode, use **Take preview** to share the current frame.

The browser uses the Microsoft Edge WebView2 Runtime. Local lessons with bundled assets can run offline. Browser and captured window sources share a picture, and recording audio still comes from the selected microphone. [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/#download-section)

## Type and add effects

Choose **T** and click where the text belongs. Use the formatting controls to change the font, size, color, capitalization, emphasis and alignment for the text box. Choose **Scroll left** or **Scroll right** and select a speed for a ticker. Click **Done** or press **Ctrl+Enter** to apply, or press **Esc** to cancel. With **T** active, click existing text to edit it.

Choose **Effects…** to select a subject sticker, import a PNG, JPG or GIF up to 3 MB, or enter a direct HTTPS image link. Select **Place effect**, then click the board or resource. Double-click the placed effect and drag it to move, or drag a selection handle to resize.

Text and effects on the board are saved with the lesson and follow its object visibility settings. Text and effects on a teaching resource stay with that source for the current session. Draft typing stays in the teacher workspace. Applied animations follow **Show on Program**, **Freeze** and **Blackout**.

## Studio controls

Open **Studio & clock…** in the teacher workspace. The clock works offline. The Windows release bundles EduCast’s FFmpeg-based media engine for DirectShow cameras and microphones, H.264/AAC recording, and live streaming. A developer checkout can use a separate FFmpeg executable for camera and recording checks. [FFmpeg licensing](https://www.ffmpeg.org/legal.html)

## Cameras

1. Select **Refresh devices** and choose an input for **Camera 1** or **Camera 2**.
2. Select **Start private preview**. If the device cannot start, check Windows camera permissions and whether another app is using it.
3. Select **Show on Program** when ready. Each camera occupies a separate 16:9 picture-in-picture position on the board. Select a different input for the second camera.
4. Clear **Show on Program** to remove a camera from the clean output, or select **Stop camera** to end capture. Private previews stay active until stopped or EduCast closes, including while the Studio panel is hidden.

A camera starts only when the teacher requests a private preview. Publishing a camera is a separate deliberate action. Freeze holds the published camera images and clock reading. Unpublishing removes the layer even while frozen. Blackout hides all layers. Starting a different lesson removes the published overlays.

Camera preview frames are scaled to 640 × 360 at 15 fps with letterboxing where needed. Capture quality depends on the camera, its driver, and USB bandwidth. Physical camera combinations still need hands-on testing.

## Clock

Choose **Digital**, **Analog**, **Stopwatch**, or **Countdown**. The clock views follow Windows local time. Stopwatch and countdown support start, pause and reset. Enter countdown duration as `MM:SS` or `H:MM:SS`, from one second to twelve hours.

Select **Show clock on Program** to place the clock in the upper-right corner of the student display. Leaving the controls closed lets a running timer continue. Countdown stops at zero.

## Record Program

1. Choose 720p, 1080p, or 4K UHD. Choose 30 fps for smoother Zoom-n-Pan transitions or 15 fps to reduce encoder load. Recording at 4K UHD (3840 × 2160) at 30 fps is demanding. Test a short recording on your computer before class.
2. For narration, select one **Recording microphone**. **No microphone** is the default for each take. Select **Refresh devices** after connecting a microphone. If your device is absent or busy, check the Windows input device and microphone permissions.
3. Select **Record Program…** and choose a destination. When a microphone is selected, the teacher toolbar shows **REC + mic** and the MP4 includes a stereo 48 kHz AAC track. The microphone starts with recording. Freeze and blackout affect video only, so use **Pause** or **Stop** to interrupt audio capture.
4. Drag the timer to move the floating controls. Choose **Pause** to suspend video, microphone and recording time. Select **Resume** to continue. The student Program stays live. The controls stay out of Program and the MP4. Select **×** to hide the bar and use the teacher toolbar instead.
5. Select **Stop** on the bar, teacher toolbar or Studio panel, even while paused. EduCast joins the recorded parts into one MP4. Leave space for a second copy during this step. Wait for the saved-file message before opening the MP4. Closing EduCast while recording also requests finalization.

The recorder takes its frames from the clean Program composition. That includes approved board content, visible live ink, published cameras and the clock. It follows freeze and blackout. A connected projector is optional. The microphone is written to the MP4 and stays out of the student display and PNG exports. Recording currently uses one selected input at a time.

The UHD profile renders the board at 3840 × 2160. Camera layers still come from the preview-sized feeds. Sustained UHD throughput depends on the computer. If the encoder falls behind, choose a lower resolution. A failure can leave a `.partial.mp4` beside the intended file. The app reports its path when it detects the failure.

## Repeat the media checks

With `ffmpeg.exe` on PATH and `ffprobe.exe` beside it, run:

```powershell
dotnet run --project tests/classroom/EduCast.Checks.csproj -c Release -- --media
```

The checks enumerate DirectShow devices, use two generated camera feeds, and compare a generated audio cue with a matching Program picture change. For physical acceptance, run two private previews on different cameras, publish both, and record a lesson-length session with the selected microphone. Clap on camera at the beginning and end to check hardware A/V sync. Unplug each device during a test and verify the resulting video and device recovery. Measure sustained UHD performance on the target machine.
