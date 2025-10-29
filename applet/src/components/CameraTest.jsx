import React, { useState, useRef, useEffect } from 'react';
import { testAPIConnection } from '../services/runcomfy';

const CameraTest = () => {
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState(null);
  const [apiTestResult, setApiTestResult] = useState(null);
  const [apiTesting, setApiTesting] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startCamera = async () => {
    try {
      console.log('Starting simple camera test...');
      
      // Get camera stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
      
      console.log('Got stream:', stream);
      
      // Attach to video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        console.log('Stream attached to video element');
        setCameraActive(true);
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError(err.message);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
    }
  };

  const testCanvas = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      // Set canvas size
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Draw video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Draw test text
      ctx.fillStyle = 'red';
      ctx.font = '30px Arial';
      ctx.fillText('Canvas is working!', 50, 50);
      
      console.log('Canvas drawn, size:', canvas.width, 'x', canvas.height);
    }
  };

  const testAPI = async () => {
    setApiTesting(true);
    setApiTestResult(null);
    try {
      const result = await testAPIConnection();
      console.log('API Test Result:', result);
      setApiTestResult(result);
    } catch (err) {
      console.error('API Test Error:', err);
      setApiTestResult({ error: true, message: err.message });
    } finally {
      setApiTesting(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Camera Test</h2>
      
      {error && <div style={{ color: 'red' }}>Error: {error}</div>}
      
      <div style={{ marginBottom: '20px' }}>
        <button onClick={startCamera} disabled={cameraActive}>
          Start Camera
        </button>
        <button onClick={stopCamera} disabled={!cameraActive} style={{ marginLeft: '10px' }}>
          Stop Camera
        </button>
        <button onClick={testCanvas} disabled={!cameraActive} style={{ marginLeft: '10px' }}>
          Test Canvas Draw
        </button>
        <button onClick={testAPI} disabled={apiTesting} style={{ marginLeft: '10px', background: 'orange', color: 'white' }}>
          {apiTesting ? 'Testing API...' : 'Test RunComfy API'}
        </button>
      </div>
      
      <div style={{ display: 'flex', gap: '20px' }}>
        <div>
          <h3>Video Element (Direct)</h3>
          <video 
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ 
              width: '400px', 
              height: '300px', 
              border: '2px solid blue',
              background: '#000'
            }}
          />
        </div>
        
        <div>
          <h3>Canvas Element</h3>
          <canvas 
            ref={canvasRef}
            style={{ 
              width: '400px', 
              height: '300px', 
              border: '2px solid green',
              background: '#222'
            }}
          />
        </div>
      </div>
      
      <div style={{ marginTop: '20px' }}>
        <h3>Debug Info:</h3>
        <pre style={{ background: '#f0f0f0', padding: '10px' }}>
          Camera Active: {cameraActive ? 'Yes' : 'No'}
          {'\n'}
          Video Element: {videoRef.current ? 'Mounted' : 'Not mounted'}
          {'\n'}
          Canvas Element: {canvasRef.current ? 'Mounted' : 'Not mounted'}
        </pre>
      </div>

      {apiTestResult && (
        <div style={{ marginTop: '20px' }}>
          <h3>API Test Result:</h3>
          <pre style={{ 
            background: apiTestResult.ok || (apiTestResult.status && apiTestResult.status === 200) ? '#d4edda' : '#f8d7da', 
            padding: '10px',
            maxHeight: '400px',
            overflow: 'auto',
            fontSize: '12px'
          }}>
            {JSON.stringify(apiTestResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default CameraTest;
