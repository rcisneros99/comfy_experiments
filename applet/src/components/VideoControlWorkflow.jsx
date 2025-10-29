import React, { useState, useRef, useEffect } from 'react';
import { runFaceControl, runPoseControl, pollForResult } from '../services/runcomfy';

const VideoControlWorkflow = ({ type, onResult }) => {
  const [referenceImage, setReferenceImage] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [overlayOpacity, setOverlayOpacity] = useState(0.5);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [error, setError] = useState(null);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayImageRef = useRef(null);
  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const animationRef = useRef(null);
  const poseDetectorRef = useRef(null);

  const workflowTitle = type === 'face' ? 'Face Control' : 'Pose Control';

  // Load reference image when it changes
  useEffect(() => {
    if (referenceImage && overlayImageRef.current === null) {
      const img = new Image();
      img.onload = () => {
        overlayImageRef.current = img;
      };
      img.src = URL.createObjectURL(referenceImage);
    }
  }, [referenceImage]);

  // Initialize camera - SIMPLIFIED VERSION THAT WORKS
  const startCamera = async () => {
    try {
      console.log('Starting camera (simple method)...');
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
      
      console.log('Got stream:', stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        console.log('Stream attached to video element');
        console.log('Setting cameraActive to true...');
        setCameraActive(true);
        console.log('Camera container should now be visible');
        
        // Start drawing loop for overlay
        setTimeout(() => {
          console.log('Starting overlay drawing...');
          startDrawingLoop();
        }, 500);
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError('Failed to access camera: ' + err.message);
    }
  };

  // Stop camera
  const stopCamera = () => {
    console.log('Stopping camera...');
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    console.log('Camera stopped');
  };

  // Drawing loop for overlay and live pose/face detection
  const startDrawingLoop = () => {
    let frameCount = 0;
    
    const drawFrame = () => {
      if (!videoRef.current || !canvasRef.current) {
        console.warn('Missing refs:', { video: !!videoRef.current, canvas: !!canvasRef.current });
        animationRef.current = requestAnimationFrame(drawFrame);
        return;
      }
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const video = videoRef.current;
      
      // Set canvas size to match video dimensions
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          console.log(`Setting canvas size to ${video.videoWidth}x${video.videoHeight}`);
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
      } else {
        // If video dimensions aren't available, set a default size
        if (canvas.width === 0 || canvas.height === 0) {
          console.log('Setting default canvas size 640x480');
          canvas.width = 640;
          canvas.height = 480;
        }
      }
      
      // Clear canvas (transparent)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw reference image overlay if available
      if (overlayImageRef.current) {
        ctx.save();
        ctx.globalAlpha = overlayOpacity;
        try {
          ctx.drawImage(overlayImageRef.current, 0, 0, canvas.width, canvas.height);
        } catch (err) {
          console.error('Error drawing overlay:', err);
        }
        ctx.restore();
      }
      
      // Draw controlnet visualization
      drawControlnetVisualization(ctx, canvas);
      
      // Draw frame counter for debugging
      ctx.fillStyle = 'lime';
      ctx.font = '16px Arial';
      ctx.fillText(`Frame: ${frameCount}`, 10, 30);
      
      // Draw video state info
      ctx.fillStyle = 'yellow';
      ctx.font = '12px Arial';
      ctx.fillText(`Video: ${video.readyState} (${video.videoWidth}x${video.videoHeight})`, 10, 50);
      
      // Log every 60 frames (about once per second at 60fps)
      frameCount++;
      if (frameCount % 60 === 0) {
        console.log(`Drawing frame ${frameCount}, video ready state: ${video.readyState}, canvas size: ${canvas.width}x${canvas.height}`);
      }
      
      animationRef.current = requestAnimationFrame(drawFrame);
    };
    
    console.log('Draw loop started');
    drawFrame();
  };

  // Simplified controlnet visualization (edge detection)
  const drawControlnetVisualization = (ctx, canvas) => {
    if (type === 'pose') {
      // Draw pose skeleton overlay
      ctx.strokeStyle = 'rgba(0, 255, 0, 0.8)';
      ctx.lineWidth = 3;
      
      // Simplified pose skeleton visualization
      // In production, you'd use MediaPipe or similar
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // Draw simple reference lines
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - 50);
      ctx.lineTo(centerX, centerY + 50);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(centerX - 50, centerY);
      ctx.lineTo(centerX + 50, centerY);
      ctx.stroke();
    } else {
      // Face control - draw face detection box
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';
      ctx.lineWidth = 2;
      
      const faceWidth = canvas.width * 0.3;
      const faceHeight = canvas.height * 0.4;
      const faceX = (canvas.width - faceWidth) / 2;
      const faceY = (canvas.height - faceHeight) / 2;
      
      ctx.strokeRect(faceX, faceY, faceWidth, faceHeight);
    }
  };

  // Start recording
  const startRecording = () => {
    if (!streamRef.current) return;
    
    chunksRef.current = [];
    
    const options = {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 2500000
    };
    
    try {
      // Record from the actual camera stream (not canvas)
      // The overlay is just for user guidance during positioning
      const mediaRecorder = new MediaRecorder(streamRef.current, options);
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedVideo(blob);
        setShowConfirmation(true);
      };
      
      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      console.log('Recording started from camera stream');
    } catch (err) {
      console.error('Recording error:', err);
      setError('Failed to start recording: ' + err.message);
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Handle reference image upload
  const handleReferenceImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReferenceImage(file);
      overlayImageRef.current = null; // Reset so it reloads
    }
  };

  // Confirm and send to API
  const handleConfirmSend = async () => {
    if (!referenceImage || !recordedVideo || !prompt) {
      setError('Missing required inputs');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setLoadingStatus('Submitting workflow...');

      // Submit the workflow
      const initialResponse = type === 'face'
        ? await runFaceControl(referenceImage, recordedVideo, prompt)
        : await runPoseControl(referenceImage, recordedVideo, prompt);
      
      console.log('Initial response:', initialResponse);
      
      // If we have a status_url, poll for the result
      if (initialResponse.status_url && initialResponse.result_url) {
        setLoadingStatus('Processing on RunComfy (this may take 5-15 minutes for videos)...');
        
        try {
          const finalResult = await pollForResult(
            initialResponse.status_url,
            initialResponse.result_url
          );
          
          console.log('Final result:', finalResult);
          
          if (onResult) {
            onResult({
              ...finalResult,
              workflow: type,
              timestamp: new Date().toISOString(),
              inputs: {
                prompt: prompt,
                referenceImage: referenceImage ? URL.createObjectURL(referenceImage) : null,
                type: type
              }
            });
          }
          
          setLoadingStatus('Complete!');
        } catch (pollError) {
          // Even if polling times out, save the request info so user can check dashboard
          console.warn('Polling error:', pollError.message);
          
          if (onResult) {
            onResult({
              status: 'in_progress',
              request_id: initialResponse.request_id,
              result_url: initialResponse.result_url,
              status_url: initialResponse.status_url,
              deployment_id: type === 'face' ? '7e73826b-a527-4bb2-902a-15c3e0d9cca3' : 'af7d0a19-4252-4f24-97f5-43f39050a9de',
              workflow: type,
              timestamp: new Date().toISOString(),
              inputs: {
                prompt: prompt,
                referenceImage: referenceImage ? URL.createObjectURL(referenceImage) : null,
                type: type
              }
            });
          }
          
          // Re-throw the error to be caught by the outer catch block
          throw pollError;
        }
      } else {
        // No polling needed, use initial response
        if (onResult) {
          onResult(initialResponse);
        }
      }
      
      // Reset state
      setTimeout(() => {
        setShowConfirmation(false);
        setRecordedVideo(null);
        setLoadingStatus('');
      }, 2000);
      
    } catch (err) {
      console.error('Workflow error:', err);
      setError(err.message);
      setLoadingStatus('');
    } finally {
      setLoading(false);
    }
  };

  // Cancel recording
  const handleCancelRecording = () => {
    setShowConfirmation(false);
    setRecordedVideo(null);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="workflow-container">
      <h2 style={{ marginBottom: '1.5rem', color: '#667eea' }}>{workflowTitle} Workflow</h2>
      
      {error && <div className="error">{error}</div>}

      {!showConfirmation ? (
        <>
          <div className="form-group">
            <label>Reference Image</label>
            <div className="file-upload">
              <input
                type="file"
                id="reference-image"
                accept="image/*"
                onChange={handleReferenceImageUpload}
              />
              <label htmlFor="reference-image" className="file-upload-btn">
                Choose Reference Image
              </label>
            </div>
            
            {referenceImage && (
              <div className="preview-container">
                <div className="preview-item">
                  <img src={URL.createObjectURL(referenceImage)} alt="Reference" />
                  <div className="preview-label">Reference Image</div>
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Describe the desired ${type} animation...`}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={startCamera}
            disabled={!referenceImage || cameraActive}
          >
            {cameraActive ? 'Camera Active' : 'Start Camera'}
          </button>

          {/* Camera view - always rendered for refs */}
          <div className="camera-overlay-container" style={{ display: cameraActive ? 'block' : 'none', marginTop: '1rem' }}>
            <div className="camera-overlay">
              {/* Video element - VISIBLE */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ 
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  border: '2px solid blue',
                  zIndex: 1,
                  background: '#000'
                }}
              />
              {/* Canvas element - overlaying video */}
              <canvas
                ref={canvasRef}
                style={{ 
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  zIndex: 2,
                  pointerEvents: 'none'
                }}
              />
            </div>
            
            <div style={{ marginTop: '10px', padding: '10px', background: '#f0f0f0', borderRadius: '5px' }}>
              <p><strong>Debug Info:</strong></p>
              <p>Camera Active: {cameraActive ? 'Yes' : 'No'}</p>
              <p>Video Element: {videoRef.current ? 'Mounted' : 'Not mounted'}</p>
              <p>Canvas Element: {canvasRef.current ? 'Mounted' : 'Not mounted'}</p>
            </div>
            
            <div className="camera-controls">
              <div className="opacity-control">
                <label>Overlay Opacity:</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                />
                <span>{Math.round(overlayOpacity * 100)}%</span>
              </div>
              
              {isRecording ? (
                <>
                  <div className="recording-indicator">
                    <div className="recording-dot"></div>
                    Recording
                  </div>
                  <button className="btn btn-secondary" onClick={stopRecording}>
                    Stop Recording
                  </button>
                </>
              ) : (
                <button className="btn btn-primary" onClick={startRecording}>
                  Start Recording
                </button>
              )}
              
              <button className="btn btn-secondary" onClick={stopCamera}>
                Close Camera
              </button>
            </div>
            
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <p><strong>Tips:</strong></p>
              <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                <li>Adjust the overlay opacity to see both the camera and reference image</li>
                <li>Position yourself to match the reference image</li>
                <li>{type === 'face' ? 'Keep your face centered in the box' : 'Align your body with the reference pose'}</li>
                <li>Press "Start Recording" when ready, then perform your desired motion</li>
              </ul>
            </div>
          </div>
        </>
      ) : (
        <div className="confirmation-page">
          <h2>Confirm Your Recording</h2>
          
          {recordedVideo && (
            <div className="preview-container" style={{ justifyContent: 'center' }}>
              <div className="preview-item">
                <video
                  src={URL.createObjectURL(recordedVideo)}
                  controls
                  style={{ maxWidth: '600px' }}
                />
                <div className="preview-label">Recorded Video</div>
              </div>
            </div>
          )}
          
          <div className="confirmation-actions">
            <button
              className="btn btn-primary"
              onClick={handleConfirmSend}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Confirm & Generate'}
            </button>
            
            <button
              className="btn btn-secondary"
              onClick={handleCancelRecording}
              disabled={loading}
            >
              Re-record
            </button>
          </div>

          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p>{loadingStatus || `Processing your ${type} control request...`}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoControlWorkflow;

