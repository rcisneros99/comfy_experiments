#!/bin/bash

# Test RunComfy API to see what the actual response structure is
# Usage: RUNCOMFY_API_KEY="your_key_here" ./test_api.sh

# Check if API key is set
if [ -z "$RUNCOMFY_API_KEY" ]; then
    echo "❌ Error: RUNCOMFY_API_KEY environment variable is not set"
    echo ""
    echo "Usage:"
    echo "  RUNCOMFY_API_KEY='your_api_key_here' ./test_api.sh"
    echo ""
    echo "Or set it in your environment:"
    echo "  export RUNCOMFY_API_KEY='your_api_key_here'"
    echo "  ./test_api.sh"
    exit 1
fi

# From your console logs
DEPLOYMENT_ID="4b179577-10d9-4309-bf61-af0e1472945d"
REQUEST_ID="24d88c57-e03e-4c41-83f4-13252eed2dd3"

echo "🔍 Testing RunComfy API Response Structure"
echo "=========================================="
echo ""
echo "Deployment ID: $DEPLOYMENT_ID"
echo "Request ID: $REQUEST_ID"
echo ""

# Test 1: Get the result
echo "📊 Test 1: Fetching result from /result endpoint"
echo "---"
RESULT_URL="https://api.runcomfy.net/prod/v1/deployments/$DEPLOYMENT_ID/requests/$REQUEST_ID/result"
echo "URL: $RESULT_URL"
echo ""

curl -s -X GET "$RESULT_URL" \
  -H "Authorization: Bearer $RUNCOMFY_API_KEY" \
  -H "Content-Type: application/json" | jq '.'

echo ""
echo ""
echo "📊 Test 2: Checking outputs.gifs array specifically"
echo "---"

curl -s -X GET "$RESULT_URL" \
  -H "Authorization: Bearer $RUNCOMFY_API_KEY" \
  -H "Content-Type: application/json" | jq '.outputs | to_entries[] | select(.value.gifs) | {key: .key, gifs: .value.gifs}'

echo ""
echo ""
echo "📊 Test 3: Looking for any 'url' fields in the response"
echo "---"

curl -s -X GET "$RESULT_URL" \
  -H "Authorization: Bearer $RUNCOMFY_API_KEY" \
  -H "Content-Type: application/json" | jq '.. | objects | select(has("url")) | {url}'

echo ""
echo ""
echo "✅ Done! Check the outputs above to see if direct URLs are present."

