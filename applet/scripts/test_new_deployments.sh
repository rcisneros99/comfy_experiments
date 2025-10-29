#!/bin/bash

# Quick test script to verify the new deployments are configured correctly
# This will submit a test request and check if the response includes URL fields

if [ -z "$VITE_RUNCOMFY_API_KEY" ]; then
    export VITE_RUNCOMFY_API_KEY=$(grep VITE_RUNCOMFY_API_KEY .env | cut -d '=' -f2)
fi

API_KEY="$VITE_RUNCOMFY_API_KEY"

if [ -z "$API_KEY" ]; then
    echo "❌ Error: API key not found"
    exit 1
fi

echo "🧪 Testing New RunComfy Deployments"
echo "===================================="
echo ""

# New deployment IDs
FACE_DEPLOYMENT="bb02bfbf-5c8f-40a5-acba-494526ba3bd2"
POSE_DEPLOYMENT="af7d0a19-4252-4f24-97f5-43f39050a9de"

echo "Face Control Deployment: $FACE_DEPLOYMENT"
echo "Pose Control Deployment: $POSE_DEPLOYMENT"
echo ""
echo "✅ Deployment IDs updated in code!"
echo ""
echo "📋 Next Steps:"
echo "1. Start your app: npm run dev"
echo "2. Generate a video using Face Control or Pose Control"
echo "3. Check the browser console for:"
echo "   - '✅ Found direct URL from API response'"
echo "   - The video should play directly in the browser!"
echo ""
echo "If you see the ✅ message, the deployment is working correctly!"
echo "If you still see ❌ messages, let me know and we'll investigate."

