# Troubleshooting Guide

## Camera Issues

### Camera not showing up

1. **Check browser permissions**
   - Click the camera icon in your browser's address bar
   - Make sure camera access is allowed for localhost
   - Try refreshing the page after granting permission

2. **Check console for errors**
   - Open browser DevTools (F12 or Cmd+Option+I on Mac)
   - Go to Console tab
   - Look for error messages when clicking "Start Camera"
   - Expected logs:
     - "Requesting camera access..."
     - "Camera access granted, stream: [object]"
     - "Video metadata loaded, starting playback"
     - "Starting drawing loop..."
     - "Draw loop started"
     - "Setting canvas size to WxH"
     - "Drawing frame 60, video ready state: 4"

3. **Browser compatibility**
   - Use Chrome, Edge, or Safari (latest versions)
   - Firefox may have different MediaStream behavior

4. **Check if another app is using the camera**
   - Close other video conferencing apps (Zoom, Teams, etc.)
   - Close other browser tabs that might be using the camera

5. **Try different video constraints**
   - If 1280x720 doesn't work, the code will fall back to available resolution

### Canvas not displaying overlay

1. **Make sure you've uploaded a reference image first**
   - The overlay only shows after uploading a reference image
   - Upload the reference image before starting the camera

2. **Check overlay opacity**
   - Use the opacity slider to adjust visibility
   - Try setting it to 1.0 (100%) to see if the reference image appears
   - Then adjust back to 0.5 for better blending

3. **Check canvas rendering**
   - The canvas should show:
     - Your camera feed (base layer)
     - Reference image overlay (semi-transparent)
     - Controlnet guides (pose skeleton or face box)

## Recording Issues

### Recording not starting

1. **Check browser support**
   - MediaRecorder API is required
   - Chrome/Edge: Full support
   - Safari: May need specific codecs
   - Firefox: Should work but may use different codec

2. **Try different codecs**
   - Current: video/webm;codecs=vp9
   - If that fails, the browser should fallback automatically

### Recording file too large

1. **Keep recordings short** (< 30 seconds recommended)
2. **Lower video quality** (adjust videoBitsPerSecond in code)
3. **Use shorter resolution** (camera already set to 720p)

## API Issues

### RunComfy API errors

1. **Check API key**
   - Make sure `.env` file exists
   - Verify `VITE_RUNCOMFY_API_KEY` is set correctly
   - Key format: `15b7dce9-9747-41ad-920e-369a473b08b5`

2. **Check network**
   - Open DevTools > Network tab
   - Look for failed requests to `api.runcomfy.net`
   - Check response for error messages

3. **Check CORS**
   - RunComfy API should allow cross-origin requests
   - If blocked, you may need a backend proxy

### File size limits

1. **Base64 encoding increases file size**
   - Images: Should work fine (< 5MB recommended)
   - Videos: Keep under 50MB
   - Longer videos may timeout or fail

## Common Solutions

### "Cannot read property of undefined"
- Usually means refs aren't initialized
- Make sure camera is started before recording
- Check that all required images/files are uploaded

### "DOMException: Permission denied"
- Browser blocked camera access
- Check site settings in browser
- May need HTTPS in production (localhost is OK for dev)

### Black canvas
- Video may not be playing
- Check console for "Video metadata loaded" message
- Try clicking on the canvas area (some browsers require user interaction)

### Choppy overlay
- Normal for simplified implementation
- MediaPipe integration would improve this
- Try reducing overlay opacity for smoother visual

## Debug Mode

To see detailed logging:
1. Open browser DevTools (F12)
2. Go to Console tab
3. You should see:
   - Camera access logs
   - Canvas size logs
   - Frame drawing logs (every 60 frames)
   - Recording start/stop logs

## Still having issues?

1. Check browser version (update to latest)
2. Try incognito/private mode
3. Try different browser
4. Check system camera settings (macOS: System Preferences > Security & Privacy > Camera)
5. Restart browser completely

