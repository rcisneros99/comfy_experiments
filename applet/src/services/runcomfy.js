const API_KEY = import.meta.env.VITE_RUNCOMFY_API_KEY;

const DEPLOYMENTS = {
  inpaint: 'fbd2f228-a80e-4196-8eb9-19cbe7f25b0d',
  facecontrol: '7e73826b-a527-4bb2-902a-15c3e0d9cca3', // Face control with SaveImage (fixed)
  posecontrol: 'af7d0a19-4252-4f24-97f5-43f39050a9de', // Body/Pose control with SaveImage node
};

// Convert file to base64 data URL
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

// Convert blob/video to base64 data URL
export const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

// Call RunComfy API
const callRunComfy = async (deployment, overrides) => {
  const url = `https://api.runcomfy.net/prod/v1/deployments/${deployment}/inference`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ overrides }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`RunComfy API error: ${response.status} - ${error}`);
  }

  return response.json();
};

// Inpaint workflow
export const runInpaint = async (image1, image2, prompt) => {
  const [image1Base64, image2Base64] = await Promise.all([
    fileToBase64(image1),
    fileToBase64(image2),
  ]);

  const overrides = {
    "78": {
      "inputs": {
        "image": image1Base64
      }
    },
    "111": {
      "inputs": {
        "prompt": prompt
      }
    },
    "180": {
      "inputs": {
        "image": image2Base64
      }
    }
  };

  return callRunComfy(DEPLOYMENTS.inpaint, overrides);
};

// Face control workflow
export const runFaceControl = async (image, video, prompt) => {
  const [imageBase64, videoBase64] = await Promise.all([
    fileToBase64(image),
    blobToBase64(video),
  ]);

  const overrides = {
    "413": {
      "inputs": {
        "image": imageBase64
      }
    },
    "555": {
      "inputs": {
        "video": videoBase64
      }
    },
    "558": {
      "inputs": {
        "prompt": prompt
      }
    }
  };

  return callRunComfy(DEPLOYMENTS.facecontrol, overrides);
};

// Pose control workflow
export const runPoseControl = async (image, video, prompt) => {
  const [imageBase64, videoBase64] = await Promise.all([
    fileToBase64(image),
    blobToBase64(video),
  ]);

  const overrides = {
    "413": {
      "inputs": {
        "image": imageBase64
      }
    },
    "555": {
      "inputs": {
        "video": videoBase64
      }
    },
    "558": {
      "inputs": {
        "prompt": prompt
      }
    }
  };

  return callRunComfy(DEPLOYMENTS.posecontrol, overrides);
};

// Poll for result using status_url from the initial response
// Default: 180 attempts × 5 seconds = 15 minutes (videos can take a while!)
export const pollForResult = async (statusUrl, resultUrl, maxAttempts = 180, interval = 5000) => {
  for (let i = 0; i < maxAttempts; i++) {
    const elapsed = ((i + 1) * interval) / 1000;
    console.log(`Polling attempt ${i + 1}/${maxAttempts} (${elapsed}s elapsed)...`);
    
    const response = await fetch(statusUrl, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Status response:', data);
    
    // Check if complete
    if (data.status === 'completed' || data.status === 'succeeded' || data.status === 'success') {
      console.log('Workflow completed! Fetching actual result from result_url...');
      
      // ALWAYS fetch from result_url when job is complete
      const urlToFetch = resultUrl || data.result_url;
      
      if (urlToFetch) {
        console.log('Fetching from:', urlToFetch);
        const resultResponse = await fetch(urlToFetch, {
          headers: {
            'Authorization': `Bearer ${API_KEY}`,
          },
        });
        
        if (!resultResponse.ok) {
          throw new Error(`Failed to fetch result: ${resultResponse.status}`);
        }
        
        const result = await resultResponse.json();
        console.log('✅ Final result fetched:', result);
        return result;
      } else {
        console.warn('No result_url available, returning status data');
        return data;
      }
    }
    
    // Check if failed
    if (data.status === 'failed' || data.status === 'error') {
      throw new Error(`Workflow failed: ${data.error || 'Unknown error'}`);
    }
    
    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  
  throw new Error('Polling timeout - workflow took too long');
};

// Fetch file as blob and create a local URL (bypasses CORS for playback)
export const downloadFileAsBlob = async (requestId, deploymentId, filename, fileType = 'output') => {
  // Use Vite proxy in development to bypass CORS
  // Proxy: /api/runcomfy/... -> https://api.runcomfy.net/prod/v1/...
  const fileUrl = `/api/runcomfy/deployments/${deploymentId}/requests/${requestId}/files/${fileType}/${filename}`;
  
  console.log('🎥 Downloading file as blob from:', fileUrl);
  console.log('   (proxied through Vite dev server to bypass CORS)');
  
  try {
    const response = await fetch(fileUrl, {
      // No need for Authorization header - proxy adds it!
    });
    
    if (response.ok) {
      const contentType = response.headers.get('content-type');
      console.log('📦 Content-Type:', contentType);
      
      // Get the file as a blob
      const blob = await response.blob();
      console.log('✅ Downloaded blob:', blob.size, 'bytes, type:', blob.type);
      
      // Create a local URL from the blob
      const blobUrl = URL.createObjectURL(blob);
      console.log('🔗 Created blob URL:', blobUrl);
      
      return {
        url: blobUrl,
        blob: blob,
        size: blob.size,
        type: blob.type || contentType
      };
    }
    
    console.warn('⚠️ Could not download file, status:', response.status);
    const errorText = await response.text();
    console.warn('Error response:', errorText);
    return null;
  } catch (err) {
    console.error('❌ Error downloading file:', err);
    return null;
  }
};

// Legacy function for compatibility
export const getFileUrl = downloadFileAsBlob;

// Test API connection
export const testAPIConnection = async () => {
  const testDeployment = DEPLOYMENTS.inpaint;
  const url = `https://api.runcomfy.net/prod/v1/deployments/${testDeployment}/inference`;
  
  console.log('Testing API connection...');
  console.log('API Key:', API_KEY ? `${API_KEY.substring(0, 8)}...` : 'NOT SET');
  console.log('Test URL:', url);
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        overrides: {
          "78": { "inputs": { "image": "data:image/png;base64,test" } },
          "111": { "inputs": { "prompt": "test" } },
          "180": { "inputs": { "image": "data:image/png;base64,test" } }
        }
      }),
    });

    const data = await response.text();
    
    return {
      status: response.status,
      ok: response.ok,
      statusText: response.statusText,
      data: data,
      headers: Object.fromEntries(response.headers.entries())
    };
  } catch (err) {
    return {
      error: true,
      message: err.message,
      stack: err.stack
    };
  }
};

