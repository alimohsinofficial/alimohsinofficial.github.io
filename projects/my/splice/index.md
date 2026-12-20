# Splice — portable FFmpeg video editor for Windows

Keep the useful parts of a recording, reframe the picture and join your cuts into one MP4. Splice is a portable Windows editor I built in Rust around FFmpeg.

[Download Splice 0.5.6 for Windows x64 (ZIP, 295 KiB)](https://alimohsinofficial.github.io/projects/my/splice/releases/0.5.6/windows-x64/Splice-0.5.6-windows-x64.zip)

SHA-256: 79bf11be7d423a422cd39a04ade15105d4fc149699d7d9204c636290342f0063

I plan to open-source Splice. The public repository and application license are pending. The ZIP includes the app, setup notes and the Inter and Lucide licenses. FFmpeg is a separate download.

Tested inputs include FLV, AVI, MOV, MKV and WebM. Other formats depend on the installed FFmpeg build. Output is MP4. This release is for Windows x64 only.

## First export

1. Extract the ZIP to a writable folder. Run Splice.exe from that folder. No installer, Python or WebView2 is required.
2. In About, choose Install FFmpeg. The installer needs internet access, curl and Windows PowerShell. It retrieves the Windows build from the imageio-ffmpeg package on PyPI.
3. Already have FFmpeg? Instead, choose Use local build and select a trusted ffmpeg.exe with libx264 and AAC support. Splice runs it immediately. Keep the ffmpeg_lib folder beside Splice.exe when moving the app.
4. Open a clip, mark the part you want with I and O, then choose Export MP4. For a straight conversion, leave the whole clip selected.

## Editing tools

- **Open & preview** — Drop files into Splice or use Add clips. Play with audio, mute the preview, expand it to full screen or step through individual frames. The editor shows the frame dimensions and frame rate.
- **Find the cut** — Jump to a timestamp or enter seconds. Zoom the timeline, fit a selection or return to the whole clip. Set In and Out points and nudge either boundary one frame at a time.
- **Assemble a sequence** — Keep several ranges from one recording or combine clips from different files. Move ranges earlier or later, remove a range and undo or redo edits.
- **Reframe the picture** — Drag to crop freely or lock the frame to 1:1, 16:9, 9:16 or 4:3. Scroll to zoom and right-drag to pan. Rotate left or right, flip horizontally or vertically, or reset the picture.
- **Join mixed footage** — Splice scales and pads mismatched frames to fit the output and matches frame rates when needed. In a sequence with audio, silent clips get a silent track so later sound stays in place.
- **Convert to MP4** — For a compatible, unedited clip, Splice tries to copy the streams without re-encoding. If that fails, it retries with encoding. Edited video uses H.264 (libx264, CRF 20, veryfast) and AAC at 192 kb/s when audio is present.
- **Manage exports** — Follow export progress or cancel. The suggested filename adds _edited.mp4 to the first source name and numbers duplicates. Choose whether to see a confirmation, then open the folder with the export selected.
- **Adjust the interface** — Follow Windows appearance or choose light or dark. Select one of eight accent colours, pick a custom colour or paste a hex value. Choose small, standard or large text.
- **Manage FFmpeg** — Check the installed version in About, check for updates manually or enable updates on startup. The built-in installer checks the package checksum. You can also select a trusted local build.

## Keyboard shortcuts

- Ctrl+O / Ctrl+S — Open clips / export MP4
- Space / M / F11 — Play or pause / mute preview / full screen
- Left / Right — Move by one frame. Hold Shift to adjust In or Ctrl to adjust Out.
- Home / End / G — Start / end / jump to time
- I / O / N — Mark In / mark Out / add a range
- [ / ] — Previous / next range
- Plus / Minus / F / 0 — Zoom in / out / fit range / fit clip
- Ctrl+Z / Ctrl+Y — Undo / redo
