import React, { useState, useRef, useEffect } from 'react';
import { runInpaint, pollForResult } from '../services/runcomfy';

const InpaintWorkflow = ({ onResult }) => {
  const [sourceImage, setSourceImage] = useState(null);
  const [referenceImage, setReferenceImage] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [isMasking, setIsMasking] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const imageRef = useRef(null);

  // Load source image onto canvas
  useEffect(() => {
    if (sourceImage && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Set canvas size to image size
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Draw image
        ctx.drawImage(img, 0, 0);
        
        // Set up drawing context
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        contextRef.current = ctx;
        imageRef.current = img;
      };
      
      img.src = URL.createObjectURL(sourceImage);
    }
  }, [sourceImage, brushSize]);

  const startDrawing = (e) => {
    if (!isMasking) return;
    setIsDrawing(true);
    const ctx = contextRef.current;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing || !isMasking) return;
    const ctx = contextRef.current;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = contextRef.current;
    ctx.closePath();
  };

  const clearMask = () => {
    if (imageRef.current && canvasRef.current) {
      const ctx = contextRef.current;
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.drawImage(imageRef.current, 0, 0);
    }
  };

  const handleSourceImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSourceImage(file);
      setIsMasking(false);
    }
  };

  const handleReferenceImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReferenceImage(file);
    }
  };

  const canvasToFile = async () => {
    return new Promise((resolve) => {
      canvasRef.current.toBlob((blob) => {
        const file = new File([blob], 'masked-image.png', { type: 'image/png' });
        resolve(file);
      }, 'image/png');
    });
  };

  const handleSubmit = async () => {
    if (!sourceImage || !referenceImage || !prompt) {
      setError('Please provide source image, reference image, and prompt');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // If masking was used, convert canvas to file
      const finalSourceImage = isMasking ? await canvasToFile() : sourceImage;

      const initialResponse = await runInpaint(finalSourceImage, referenceImage, prompt);
      console.log('Inpaint initial response:', initialResponse);
      
      // Poll for result if we have status_url
      if (initialResponse.status_url && initialResponse.result_url) {
        try {
          const finalResult = await pollForResult(
            initialResponse.status_url,
            initialResponse.result_url
          );
          console.log('Inpaint final result:', finalResult);
          
          if (onResult) {
            onResult({
              ...finalResult,
              workflow: 'inpaint',
              timestamp: new Date().toISOString(),
              inputs: {
                prompt: prompt,
                sourceImage: sourceImage ? URL.createObjectURL(sourceImage) : null,
                referenceImage: referenceImage ? URL.createObjectURL(referenceImage) : null
            }
            });
          }
        } catch (pollError) {
          // Even if polling times out, save the request info so user can check dashboard
          console.warn('Polling error:', pollError.message);
          
          if (onResult) {
            onResult({
              status: 'in_progress',
              request_id: initialResponse.request_id,
              result_url: initialResponse.result_url,
              status_url: initialResponse.status_url,
              deployment_id: 'fbd2f228-a80e-4196-8eb9-19cbe7f25b0d',
              workflow: 'inpaint',
              timestamp: new Date().toISOString(),
              inputs: {
                prompt: prompt,
                sourceImage: sourceImage ? URL.createObjectURL(sourceImage) : null,
                referenceImage: referenceImage ? URL.createObjectURL(referenceImage) : null
              }
            });
          }
          
          // Re-throw the error to be caught by the outer catch block
          throw pollError;
        }
      } else {
        // No polling needed
        if (onResult) {
          onResult(initialResponse);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="workflow-container">
      <h2 style={{ marginBottom: '1.5rem', color: '#667eea' }}>Inpaint Workflow</h2>
      
      {error && <div className="error">{error}</div>}

      <div className="form-group">
        <label>Source Image (to be inpainted)</label>
        <div className="file-upload">
          <input
            type="file"
            id="source-image"
            accept="image/*"
            onChange={handleSourceImageUpload}
          />
          <label htmlFor="source-image" className="file-upload-btn">
            Choose Source Image
          </label>
        </div>
        
        {sourceImage && (
          <div className="canvas-container">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              style={{ maxWidth: '100%', height: 'auto' }}
            />
            
            <div className="canvas-controls">
              <button
                className={`btn ${isMasking ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setIsMasking(!isMasking)}
              >
                {isMasking ? 'Stop Masking' : 'Start Masking'}
              </button>
              
              {isMasking && (
                <>
                  <button className="btn btn-secondary" onClick={clearMask}>
                    Clear Mask
                  </button>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label htmlFor="brush-size">Brush Size:</label>
                    <input
                      type="range"
                      id="brush-size"
                      min="5"
                      max="50"
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      style={{ width: '150px' }}
                    />
                    <span>{brushSize}px</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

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
          placeholder="Describe what you want to inpaint..."
        />
      </div>

      <button
        className="btn btn-primary"
        onClick={handleSubmit}
        disabled={loading || !sourceImage || !referenceImage || !prompt}
      >
        {loading ? 'Processing...' : 'Generate Inpaint'}
      </button>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Processing your inpaint request...</p>
        </div>
      )}
    </div>
  );
};

export default InpaintWorkflow;

