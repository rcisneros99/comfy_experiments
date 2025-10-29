import React, { useState, useEffect } from 'react';
import InpaintWorkflow from './components/InpaintWorkflow';
import VideoControlWorkflow from './components/VideoControlWorkflow';
import CameraTest from './components/CameraTest';
import ResultsGallery from './components/ResultsGallery';
import AddManualResult from './components/AddManualResult';
import APIDiagnostics from './components/APIDiagnostics';
import { saveResult, getResults, clearResults, deleteResult } from './utils/storage';

function App() {
  const [activeWorkflow, setActiveWorkflow] = useState('inpaint');
  const [activeTab, setActiveTab] = useState('workflows'); // 'workflows' or 'gallery'
  const [results, setResults] = useState([]);
  const [outputImage, setOutputImage] = useState(null);

  // Load results from localStorage on mount
  useEffect(() => {
    const stored = getResults();
    setResults(stored);
    console.log('Loaded', stored.length, 'results from storage');
  }, []);

  const handleResult = (result) => {
    console.log('Workflow result:', result);
    
    const newResult = {
      workflow: result.workflow || activeWorkflow,
      timestamp: result.timestamp || new Date().toISOString(),
      data: result,
      inputs: result.inputs || {} // Store input data if available
    };
    
    // Save to localStorage
    saveResult(newResult);
    
    // Update state
    setResults(prev => [newResult, ...prev]);

    // Extract output URL from various possible response structures
    let outputUrl = null;
    
    // Helper function to extract URL from outputs (handles both array and object)
    const extractFromOutputs = (outputs) => {
      if (!outputs) return null;
      
      // If outputs is an array
      if (Array.isArray(outputs) && outputs.length > 0) {
        const output = outputs[0];
        return output.url || output.data || output.file_url;
      }
      
      // If outputs is an object (RunComfy often returns this)
      if (typeof outputs === 'object') {
        for (const [key, value] of Object.entries(outputs)) {
          if (Array.isArray(value) && value.length > 0) {
            const item = value[0];
            if (typeof item === 'object') {
              const url = item.url || item.data || item.file_url;
              if (url) return url;
            } else if (typeof item === 'string' && item.startsWith('http')) {
              return item;
            }
          } else if (typeof value === 'string' && value.startsWith('http')) {
            return value;
          } else if (typeof value === 'object' && value !== null) {
            const url = value.url || value.data || value.file_url;
            if (url) return url;
          }
        }
      }
      
      return null;
    };
    
    // Check common RunComfy response structures
    outputUrl = extractFromOutputs(result.outputs) ||
                extractFromOutputs(result.result?.outputs) ||
                extractFromOutputs(result.data?.outputs) ||
                (result.output?.url || result.output?.data || result.output?.file_url) ||
                result.output_url;
    
    if (outputUrl) {
      setOutputImage(outputUrl);
    }
    
    // Switch to gallery tab to show result
    setActiveTab('gallery');
  };

  const handleDeleteResult = (timestamp) => {
    deleteResult(timestamp);
    setResults(prev => prev.filter(r => r.timestamp !== timestamp));
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to delete all results?')) {
      clearResults();
      setResults([]);
    }
  };

  const handleUseOutputAsInput = () => {
    if (outputImage) {
      // Convert output image to File object for reuse
      fetch(outputImage)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], 'output-image.png', { type: 'image/png' });
          // Store in state or pass to workflow
          alert('Output image ready to use as input. Please select it in the file picker.');
        });
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎨 ComfyUI Workflow Studio</h1>
        <p>Professional AI Image & Video Generation</p>
      </header>

      {/* Main tabs */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        justifyContent: 'center',
        marginBottom: '2rem'
      }}>
        <button
          className={`workflow-btn ${activeTab === 'workflows' ? 'active' : ''}`}
          onClick={() => setActiveTab('workflows')}
          style={{ fontSize: '1.1rem', padding: '0.75rem 2rem' }}
        >
          🎬 Create Workflows
        </button>
        <button
          className={`workflow-btn ${activeTab === 'gallery' ? 'active' : ''}`}
          onClick={() => setActiveTab('gallery')}
          style={{ fontSize: '1.1rem', padding: '0.75rem 2rem' }}
        >
          🖼️ Gallery ({results.length})
        </button>
        <button
          className={`workflow-btn ${activeTab === 'diagnostics' ? 'active' : ''}`}
          onClick={() => setActiveTab('diagnostics')}
          style={{ fontSize: '1.1rem', padding: '0.75rem 2rem' }}
        >
          🔧 Diagnostics
        </button>
      </div>

      {activeTab === 'workflows' && (
        <>
          <div className="workflow-selector">
        <button
          className={`workflow-btn ${activeWorkflow === 'inpaint' ? 'active' : ''}`}
          onClick={() => setActiveWorkflow('inpaint')}
        >
          🖌️ Inpaint
        </button>
        <button
          className={`workflow-btn ${activeWorkflow === 'facecontrol' ? 'active' : ''}`}
          onClick={() => setActiveWorkflow('facecontrol')}
        >
          😊 Face Control
        </button>
        <button
          className={`workflow-btn ${activeWorkflow === 'posecontrol' ? 'active' : ''}`}
          onClick={() => setActiveWorkflow('posecontrol')}
        >
          🕺 Pose Control
        </button>
        <button
          className={`workflow-btn ${activeWorkflow === 'cameratest' ? 'active' : ''}`}
          onClick={() => setActiveWorkflow('cameratest')}
          style={{ background: 'orange' }}
        >
          📹 Camera Test
        </button>
      </div>

      {activeWorkflow === 'inpaint' && (
        <InpaintWorkflow onResult={handleResult} />
      )}

      {activeWorkflow === 'facecontrol' && (
        <VideoControlWorkflow type="face" onResult={handleResult} />
      )}

      {activeWorkflow === 'posecontrol' && (
        <VideoControlWorkflow type="pose" onResult={handleResult} />
      )}

      {activeWorkflow === 'cameratest' && (
        <CameraTest />
      )}
        </>
      )}

      {activeTab === 'gallery' && (
        <>
          <AddManualResult onAdd={handleResult} />
          <ResultsGallery 
            results={results}
            onDelete={handleDeleteResult}
            onClearAll={handleClearAll}
          />
        </>
      )}

      {activeTab === 'diagnostics' && (
        <APIDiagnostics />
      )}

      {activeTab === 'workflows' && results.length > 0 && (
        <div className="result-container">
          <h3>📊 Recent Results</h3>
          
          {results.map((result, index) => (
            <div key={index} style={{ 
              marginBottom: '1rem', 
              padding: '1rem', 
              background: 'white', 
              borderRadius: '8px',
              border: '1px solid #e0e0e0'
            }}>
              <p><strong>Workflow:</strong> {result.workflow}</p>
              <p><strong>Time:</strong> {new Date(result.timestamp).toLocaleString()}</p>
              <p><strong>Status:</strong> {result.data.status || 'Completed'}</p>
              
              {result.data.request_id && (
                <p><strong>Request ID:</strong> {result.data.request_id}</p>
              )}
              
              {/* Find and display output media */}
              {(() => {
                const data = result.data;
                console.log('Displaying result for:', result.workflow, 'Data:', data);
                
                // Search for media URL in all possible locations
                let mediaUrl = null;
                
                // Helper to extract from outputs (array or object)
                const extractUrl = (outputs) => {
                  if (!outputs) return null;
                  
                  if (Array.isArray(outputs)) {
                    for (const output of outputs) {
                      const url = output.url || output.data || output.file_url || output.files?.[0]?.url;
                      if (url) return url;
                    }
                  } else if (typeof outputs === 'object') {
                    // outputs is an object, iterate through values
                    for (const [key, value] of Object.entries(outputs)) {
                      if (Array.isArray(value)) {
                        for (const item of value) {
                          if (typeof item === 'object') {
                            const url = item.url || item.data || item.file_url;
                            if (url) return url;
                          } else if (typeof item === 'string' && item.startsWith('http')) {
                            return item;
                          }
                        }
                      } else if (typeof value === 'string' && value.startsWith('http')) {
                        return value;
                      } else if (typeof value === 'object' && value !== null) {
                        const url = value.url || value.data || value.file_url;
                        if (url) return url;
                      }
                    }
                  }
                  return null;
                };
                
                // Check all possible structures
                mediaUrl = extractUrl(data.outputs) ||
                          extractUrl(data.result?.outputs) ||
                          extractUrl(data.data?.outputs) ||
                          (data.output?.url || data.output?.data || data.output?.file_url) ||
                          data.output_url;
                
                console.log('Extracted media URL:', mediaUrl);
                
                // Determine if video or image (video workflows get video player)
                const isVideo = result.workflow.includes('control') || 
                                result.workflow === 'facecontrol' || 
                                result.workflow === 'posecontrol' ||
                                (mediaUrl && (mediaUrl.includes('.mp4') || mediaUrl.includes('.webm')));
                
                return mediaUrl ? (
                  <div style={{ marginTop: '1rem', border: '2px solid #667eea', borderRadius: '8px', padding: '10px' }}>
                    <p style={{ marginBottom: '10px', fontWeight: 'bold', color: '#667eea' }}>
                      🎬 {isVideo ? 'Generated Video' : 'Generated Image'}
                    </p>
                    {isVideo ? (
                      <video 
                        src={mediaUrl} 
                        controls 
                        autoPlay
                        loop
                        style={{ width: '100%', maxHeight: '500px', borderRadius: '8px', background: '#000' }}
                      />
                    ) : (
                      <img 
                        src={mediaUrl} 
                        alt="Result" 
                        style={{ width: '100%', maxHeight: '500px', borderRadius: '8px', objectFit: 'contain' }}
                      />
                    )}
                    <p style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                      URL: <a href={mediaUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>{mediaUrl.substring(0, 60)}...</a>
                    </p>
                  </div>
                ) : (
                  <div style={{ marginTop: '1rem', padding: '1rem', background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px' }}>
                    <p style={{ marginBottom: '10px' }}><strong>⚠️ No media URL found in result</strong></p>
                    <p style={{ fontSize: '12px', marginBottom: '10px' }}>The workflow completed but the output structure is unexpected.</p>
                    <details>
                      <summary style={{ cursor: 'pointer', fontWeight: 'bold', marginBottom: '10px' }}>View Raw Response Data</summary>
                      <pre style={{ fontSize: '10px', overflow: 'auto', maxHeight: '300px', background: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
                        {JSON.stringify(data, null, 2)}
                      </pre>
                    </details>
                  </div>
                );
              })()}
              
              <div className="result-actions" style={{ marginTop: '1rem' }}>
                {(() => {
                  const data = result.data;
                  let mediaUrl = null;
                  
                  if (data.outputs && data.outputs.length > 0) {
                    mediaUrl = data.outputs[0].url || data.outputs[0].data || data.outputs[0].file_url;
                  } else if (data.output) {
                    mediaUrl = data.output.url || data.output.data || data.output.file_url;
                  } else if (data.output_url) {
                    mediaUrl = data.output_url;
                  } else if (data.result && data.result.outputs) {
                    mediaUrl = data.result.outputs[0].url || data.result.outputs[0].data;
                  }
                  
                  return mediaUrl ? (
                    <>
                      <a
                        href={mediaUrl}
                        download
                        className="btn btn-secondary"
                        style={{ textDecoration: 'none' }}
                      >
                        Download
                      </a>
                      <button
                        className="btn btn-primary"
                        onClick={handleUseOutputAsInput}
                      >
                        Use as Input
                      </button>
                    </>
                  ) : null;
                })()}
              </div>
            </div>
          ))}
        </div>
      )}

      <footer style={{ 
        textAlign: 'center', 
        marginTop: '3rem', 
        padding: '2rem',
        color: 'white',
        opacity: 0.8
      }}>
        <p>Powered by RunComfy & ComfyUI</p>
      </footer>
    </div>
  );
}

export default App;

