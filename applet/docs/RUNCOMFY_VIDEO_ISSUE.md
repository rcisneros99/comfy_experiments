# RunComfy API Video Download Issue

## Problem Summary

The RunComfy API **does not provide direct URLs** for video files in our deployment. 

**ROOT CAUSE IDENTIFIED:** This is a **deployment configuration issue**, not a limitation of the RunComfy API.

According to RunComfy support:
- Serverless deployments SHOULD include `url` fields with direct download links in the `/result` response
- Our response is missing these `url` fields
- The presence of local file paths (`/workspace/ComfyUI/output/...`) indicates files are still on the temporary execution instance
- Files are not being uploaded to RunComfy's storage system
- **The deployment needs to be reconfigured to enable serverless file storage**

## What We Tested (October 28, 2025)

### Test Results from API

When fetching results from the `/result` endpoint, video outputs return:

```json
{
  "type": "output",
  "format": "video/h264-mp4",
  "filename": "WanVideoWrapper_VACE_startendframe_00017.mp4",
  "fullpath": "/workspace/ComfyUI/output/WanVideoWrapper_VACE_startendframe_00017.mp4",
  "subfolder": "",
  "frame_rate": 16
}
```

**❌ Missing: No `url` field with S3/CDN direct download link**

### File Download Endpoints Tested

All of the following endpoints returned `403 Forbidden` with `IncompleteSignatureException`:

1. `/prod/v1/deployments/{deployment_id}/requests/{request_id}/files/{type}/{filename}`
2. `/prod/v1/deployments/{deployment_id}/requests/{request_id}/result/outputs/{filename}`
3. `/prod/v1/instances/{instance_id}/files/{type}/{filename}`
4. Various other patterns

**Root Cause Discovered:**

The error message reveals the issue:
```
"Invalid key=value pair (missing equal-sign) in Authorization header 
(hashed with SHA-256 and encoded with Base64)"
```

**File endpoints require AWS Signature V4 authentication, NOT Bearer tokens.**

- Bearer tokens work for: `/inference`, `/status`, `/result` (API endpoints)
- Bearer tokens DON'T work for: `/files/` (storage endpoints)

This suggests files are stored in AWS S3 or similar object storage that requires:
- AWS Signature V4 signed requests
- Pre-signed URLs with temporary credentials
- Or a different authentication mechanism entirely

**Note**: CORS headers ARE present (`access-control-allow-origin: *`), but Bearer token authentication is not accepted.

## Documentation vs Reality

### What the Docs Say

From https://docs.runcomfy.com/async-queue-endpoints#response-example-4:

> For "succeeded":
> - **outputs** (array): Generated files, each with:
>   - **url** (string): Direct link to the output file (e.g., `"https://example.com/outputs/ComfyUI_00001_.png"`).
>   - **filename** (string): Name of the output file.

### Actual API Behavior

- ✅ Images: Unknown (not tested in our case)
- ❌ Videos: No direct URLs provided
- ❌ File endpoints: Authentication failures

## Current Solution

**Users must download videos from the RunComfy Dashboard:**

1. App shows success message with filename
2. Provides direct link to request in dashboard:  
   `https://www.runcomfy.com/deployments/{deployment_id}/requests/{request_id}`
3. User clicks link and downloads from dashboard interface

## Future Solutions

### Option 1: Backend Proxy (Recommended)

Create a simple Node.js/Express backend:

```javascript
// server.js
app.get('/api/download/:deploymentId/:requestId/:filename', async (req, res) => {
  const { deploymentId, requestId, filename } = req.params;
  
  // First get result to find file metadata
  const resultRes = await fetch(
    `https://api.runcomfy.net/prod/v1/deployments/${deploymentId}/requests/${requestId}/result`,
    {
      headers: { 'Authorization': `Bearer ${process.env.RUNCOMFY_API_KEY}` }
    }
  );
  
  const result = await resultRes.json();
  
  // Find the video file in outputs
  // ... extract download URL or stream the file
  
  // Proxy the video to the frontend
  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Access-Control-Allow-Origin', '*');
  // ... pipe the video stream
});
```

**Pros:**
- Full control over CORS
- Can add caching, compression, etc.
- Works reliably

**Cons:**
- Requires backend deployment
- Additional infrastructure cost

### Option 2: Contact RunComfy Support

Ask RunComfy to:
1. Enable direct S3/CDN URLs for video outputs (like they may do for images)
2. Fix authentication on file download endpoints
3. Provide proper CORS headers on file endpoints

**Questions to ask:**
- "Why don't video outputs have `url` fields like the docs say?"
- "How are we supposed to download videos from the API?"
- "Can you enable pre-signed S3 URLs for video outputs?"

### Option 3: Use WebSocket/Instance Proxy

If RunComfy has a WebSocket or Instance Proxy feature (mentioned in docs), explore using that to get files while the instance is still running.

## Test Scripts Created

1. **`test_api.js`** - Tests the full API response structure
2. **`test_file_download.sh`** - Tests various file download endpoint patterns

## Related Documentation

- [RunComfy Async Queue Endpoints](https://docs.runcomfy.com/async-queue-endpoints)
- [RunComfy Instance Proxy](https://docs.runcomfy.com/instance-proxy-endpoints) (if available)

## What Needs to Happen

### RunComfy Side (Deployment Configuration)

**Deployment ID:** `4b179577-10d9-4309-bf61-af0e1472945d`

RunComfy needs to:
1. ✅ Configure this deployment to upload files to their storage system
2. ✅ Ensure the `/result` endpoint includes `url` fields in the response
3. ✅ Enable serverless file storage for video outputs

Once this is configured, the response should look like:
```json
{
  "outputs": {
    "427": {
      "gifs": [
        {
          "url": "https://storage.runcomfy.com/path/to/video.mp4",
          "filename": "video.mp4",
          "type": "output",
          "subfolder": "",
          "format": "video/h264-mp4"
        }
      ]
    }
  }
}
```

### Our Side (Code)

The code is **already prepared** to handle direct URLs:
1. ✅ Checks for `url`, `data`, or `file_url` fields in the response
2. ✅ If URL is present, plays video directly in browser
3. ✅ If URL is missing, shows dashboard download link
4. ✅ Provides helpful error messages in console

**No code changes needed** - once RunComfy fixes the deployment configuration, videos will automatically play in the browser!

## Conclusion

This is a **deployment configuration issue on RunComfy's side**, not a code problem or API limitation.

Current workaround:
1. ✅ Detecting when direct URLs are unavailable
2. ✅ Showing clear success message
3. ✅ Providing one-click link to download from dashboard
4. ✅ Copying request ID for easy reference

Once the deployment is properly configured, the app will automatically start playing videos directly without any code changes.

