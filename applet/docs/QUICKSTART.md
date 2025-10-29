# Quick Start Guide

## Fixed Issues ✅

The camera overlay feature has been completely fixed! Here's what was wrong and what's been corrected:

### Previous Issues:
1. ❌ Video element was hidden but not properly feeding to canvas
2. ❌ Reference image was reloading every frame (performance issue)
3. ❌ Canvas wasn't properly sized or positioned
4. ❌ Drawing loop had timing issues

### Fixes Applied:
1. ✅ Video now properly streams to canvas via `drawImage()`
2. ✅ Reference image loads once and is cached in `overlayImageRef`
3. ✅ Canvas properly sized to match video dimensions
4. ✅ Smooth 60fps drawing loop with proper state management
5. ✅ Added debug logging to troubleshoot issues
6. ✅ Improved CSS for proper overlay positioning

## How to Use

### Starting the App

```bash
cd /Users/rcisneros/comfy_experiments/applet
npm run dev
```

Then open: **http://localhost:3000**

### Using Face/Pose Control with Camera Overlay

1. **Select Workflow**
   - Click "Face Control" or "Pose Control" button

2. **Upload Reference Image**
   - Click "Choose Reference Image"
   - Select the character/person you want to animate

3. **Start Camera**
   - Click "Start Camera" button
   - Allow camera access when prompted
   - You should see:
     - Your camera feed
     - Reference image overlaid (semi-transparent)
     - Pose guides or face box overlay

4. **Adjust Overlay**
   - Use the "Overlay Opacity" slider
   - At 0%: Only camera visible
   - At 100%: Only reference image visible
   - Sweet spot: 40-60% for best alignment

5. **Position Yourself**
   - Match your pose/face to the reference image
   - The overlay helps you align perfectly
   - Take your time to get the position right

6. **Record**
   - Click "Start Recording" when ready
   - Perform your motion/expression
   - Click "Stop Recording" when done

7. **Confirm & Submit**
   - Review the recorded video
   - Click "Confirm & Generate" to send to RunComfy
   - Or click "Re-record" to try again

8. **Wait for Results**
   - Processing may take 30 seconds to several minutes
   - Results will appear in "Recent Results" section

## What You'll See

### Camera Canvas Display:
- **Base Layer**: Your live camera feed
- **Overlay Layer**: Semi-transparent reference image (adjustable opacity)
- **Guide Layer**: 
  - Face Control: Cyan box showing face detection area
  - Pose Control: Green skeleton lines for body alignment

### Console Logs (for debugging):
Open DevTools (F12) to see:
```
Requesting camera access...
Camera access granted, stream: MediaStream {...}
Video metadata loaded, starting playback
Starting drawing loop...
Draw loop started
Setting canvas size to 1280x720
Drawing frame 60, video ready state: 4
Drawing frame 120, video ready state: 4
...
```

## Tips for Best Results

### Face Control:
- Keep your face centered in the cyan box
- Match the face angle of reference image
- Good lighting helps
- Stay relatively still while positioning

### Pose Control:
- Align your body with the green skeleton guides
- Match the reference pose as closely as possible
- Leave some space around you in frame
- Use the overlay to check shoulder/hip alignment

### Recording:
- Start with a static pose matching the reference
- Then perform your motion smoothly
- Keep recordings under 15-20 seconds for best results
- The controlnet will transfer the motion to the character

## Browser Requirements

- **Best**: Chrome 90+ or Edge 90+
- **Good**: Safari 14+ (may need different codec)
- **OK**: Firefox 88+ (some features may differ)

## Troubleshooting

If camera doesn't work:
1. Check browser console (F12) for errors
2. Make sure camera permission is granted
3. Try refreshing the page
4. See TROUBLESHOOTING.md for detailed help

If overlay doesn't show:
1. Make sure you uploaded a reference image first
2. Adjust opacity slider to 50-100%
3. Check console for image loading errors

## Architecture

The camera overlay works by:
1. Getting MediaStream from `getUserMedia()`
2. Feeding video element with stream
3. Drawing video frames to canvas using `requestAnimationFrame()`
4. Overlaying reference image with adjustable alpha
5. Drawing pose/face guides on top
6. Recording from canvas using `captureStream()`

This way, everything (camera + overlay + guides) is captured in the recording!

## Next Steps

After you get a result:
- Download the video
- Use output as input for another workflow
- Try different prompts for different effects
- Experiment with overlay opacity for different alignment styles

Enjoy! 🎉

