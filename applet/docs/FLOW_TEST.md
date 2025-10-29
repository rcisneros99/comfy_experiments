# Complete Workflow Test Guide

## 🎯 Current Implementation Status

### ✅ WORKING:
1. **Camera Display** - Shows live video feed
2. **Overlay System** - Reference image overlays on camera for positioning
3. **Recording** - Records actual camera stream (not overlay)
4. **Masking Tool** - Canvas-based image masking for inpaint
5. **API Service** - Ready to call RunComfy endpoints

### ⚠️ SIMPLIFIED (No MediaPipe yet):
- Pose visualization: Simple skeleton lines
- Face visualization: Bounding box
- **These are visual guides only, not real pose detection**

---

## 🧪 How to Test Each Workflow

### 1️⃣ **Inpaint Workflow**

**Steps:**
1. Go to **Inpaint** tab
2. Upload **Source Image** (image to modify)
3. Click "Start Masking"
4. Draw on the image (red brush)
5. Adjust brush size if needed
6. Upload **Reference Image** (character to insert)
7. Write a prompt: "Put the [character description] from reference into the masked area"
8. Click "Generate Inpaint"

**What Happens:**
- Masked image + reference + prompt → RunComfy API
- Result appears in "Recent Results"
- Can download or use as input for next workflow

---

### 2️⃣ **Face Control Workflow**

**Steps:**
1. Go to **Face Control** tab
2. Upload **Reference Image** (character whose face you want to animate)
3. Write prompt: "Character looking around, smiling, talking"
4. Click **"Start Camera"**
5. **Position yourself:**
   - Adjust "Overlay Opacity" slider to see both camera and reference
   - Match your face position to the reference face
   - Center your face in the cyan box guide
6. Click **"Start Recording"**
7. Perform facial expressions/movements
8. Click **"Stop Recording"**
9. Review the recording on confirmation page
10. Click **"Confirm & Generate"** to send to API

**What Gets Sent:**
- Reference image (character)
- Your recorded video (just camera, no overlay)
- Prompt
- RunComfy applies face controlnet

---

### 3️⃣ **Pose Control Workflow**

**Steps:**
1. Go to **Pose Control** tab
2. Upload **Reference Image** (character to animate)
3. Write prompt: "Character dancing, waving, doing martial arts moves"
4. Click **"Start Camera"**
5. **Position yourself:**
   - Adjust overlay opacity
   - Match your body position to the reference
   - Align with the green skeleton guides
6. Click **"Start Recording"**
7. Perform body movements
8. Click **"Stop Recording"**
9. Review & confirm
10. Click **"Confirm & Generate"**

**What Gets Sent:**
- Reference image (character)
- Your recorded video (clean camera feed)
- Prompt
- RunComfy applies pose controlnet

---

## 🔍 Debug Tools

### **Camera Test Tab** (Orange Button)
- Tests camera access directly
- Tests canvas drawing
- **Tests RunComfy API connection**
- Shows API response (status, headers, data)

**Use this to verify:**
- ✅ Camera works
- ✅ API key is valid
- ✅ RunComfy endpoints are accessible

---

## 📝 Key Points

### **The Overlay is for YOU, not the API**
- Reference image overlay = visual guide for positioning
- Recording captures ONLY your camera feed
- API receives: your video + reference image separately
- API does the controlnet magic

### **Workflow:**
```
1. Upload reference image
2. Camera shows: YOUR VIDEO + reference overlay (guidance)
3. You position yourself to match
4. Record: Captures ONLY your video
5. API receives: clean video + reference image
6. API outputs: character performing your movements
```

### **Why This Works:**
- You see the overlay → position correctly
- Recording is clean → better API results
- API applies controlnet → transfers your motion to character

---

## 🚨 Common Issues

### Camera not showing:
- Check Camera Test tab
- Grant browser permissions
- Close other apps using camera

### Recording not working:
- Check console for MediaRecorder errors
- Try Chrome/Edge (best support)
- Keep recordings short (< 30 seconds)

### API errors:
- Click "Test RunComfy API" in Camera Test
- Check status code:
  - 200 = Working!
  - 401 = API key issue
  - 404 = Wrong deployment ID
  - Network error = CORS/connection

---

## 🎬 Quick Test Sequence

**5-Minute Full Test:**

1. **Test API** (Camera Test tab)
   - Click "Test RunComfy API"
   - Verify status 200 or check error

2. **Test Inpaint**
   - Upload 2 images
   - Draw mask
   - Submit (won't actually work without real images, but tests flow)

3. **Test Face Control**
   - Upload reference image
   - Start camera (should see yourself)
   - Record 3 seconds
   - Confirm (can cancel, just testing flow)

4. **Test Pose Control**
   - Same as face control
   - Test body movements instead

**Expected Results:**
- Camera shows ✓
- Overlay adjustable ✓
- Recording works ✓
- Confirmation page shows ✓
- API calls execute ✓

---

## 🔧 What's Next?

### Optional Enhancements:
1. **MediaPipe Integration** - Real pose/face tracking
2. **Live Pose Preview** - Actual skeleton detection
3. **Better Error Handling** - User-friendly messages
4. **Progress Indicators** - Show API processing status
5. **Result Gallery** - Save/manage outputs

### Current State:
**The app is FUNCTIONAL for the core workflow:**
- ✅ Upload inputs
- ✅ Visual guidance (overlay)
- ✅ Record clean video
- ✅ Send to RunComfy API
- ✅ Display results

**Ready to use!** 🚀

