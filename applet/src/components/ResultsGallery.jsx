import React, { useState, useEffect } from 'react';
import { downloadFile, deleteResult } from '../utils/storage';

// Component to try resolving video URLs from filenames OR refetch from /result endpoint
const VideoWithFallback = ({ result, gif, resultEndpointUrl }) => {
  const [videoUrl, setVideoUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const tryGetVideo = async () => {
      // CASE 1: If we have a URL that ends with /result, fetch the actual result JSON
      if (resultEndpointUrl && resultEndpointUrl.includes('/result')) {
        console.log('🔄 Refetching result from endpoint:', resultEndpointUrl);
        try {
          const API_KEY = import.meta.env.VITE_RUNCOMFY_API_KEY;
          const response = await fetch(resultEndpointUrl, {
            headers: { 'Authorization': `Bearer ${API_KEY}` }
          });
          
          if (response.ok) {
            const fullResult = await response.json();
            console.log('📦 Fetched full result:', fullResult);
            
            // Now extract the video URL from the outputs
            if (fullResult.outputs && typeof fullResult.outputs === 'object') {
              for (const [key, value] of Object.entries(fullResult.outputs)) {
                if (value.gifs && Array.isArray(value.gifs) && value.gifs.length > 0) {
                  const gif = value.gifs[0];
                  console.log('🔍 Examining gif object:', JSON.stringify(gif, null, 2));
                  // According to RunComfy docs, the 'url' field should have the direct download link
                  const directUrl = gif.url || gif.data || gif.file_url;
                  if (directUrl) {
                    console.log('✅ Found direct URL from API response:', directUrl);
                    setVideoUrl(directUrl);
                    setLoading(false);
                    return;
                  }
                  console.warn('❌ No direct URL found! RunComfy API response is missing the url field.');
                  console.warn('   Available fields:', Object.keys(gif));
                  console.warn('   This indicates a deployment configuration issue:');
                  console.warn('   - Files are still on temporary execution instance');
                  console.warn('   - Files were not uploaded to RunComfy storage system');
                  console.warn('   - Deployment may need to be reconfigured for serverless file storage');
                }
              }
            }
          }
        } catch (err) {
          console.error('Error refetching result:', err);
        }
      }
      
      // CASE 2: We have a gif object with URL already
      if (gif && (gif.url || gif.data || gif.file_url)) {
        const directUrl = gif.url || gif.data || gif.file_url;
        console.log('✅ Using direct URL from gif object:', directUrl);
        setVideoUrl(directUrl);
        setLoading(false);
        return;
      }
      
      setError('No direct URL found in API response');
      setLoading(false);
    };

    tryGetVideo();
    
    // Cleanup: Revoke blob URL when component unmounts
    return () => {
      if (videoUrl && videoUrl.startsWith('blob:')) {
        console.log('🧹 Cleaning up blob URL');
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [result, gif, resultEndpointUrl]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#000', color: 'white' }}>
        Loading video...
      </div>
    );
  }

  if (error || !videoUrl) {
    const requestId = result.data.request_id;
    const deploymentId = result.data.deployment_id || 
      (result.workflow === 'facecontrol' 
        ? '7e73826b-a527-4bb2-902a-15c3e0d9cca3'
        : result.workflow === 'posecontrol'
        ? 'af7d0a19-4252-4f24-97f5-43f39050a9de'
        : 'fbd2f228-a80e-4196-8eb9-19cbe7f25b0d');
    
    // Direct link to the request in RunComfy dashboard
    const runcomfyRequestUrl = `https://www.runcomfy.com/deployments/${deploymentId}/requests/${requestId}`;
    
    return (
      <div style={{ padding: '1rem', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', color: 'white', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', borderRadius: '8px' }}>
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <div style={{ fontSize: '48px', marginBottom: '0.5rem' }}>🎬</div>
          <p style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '0.5rem', color: '#4ade80' }}>Video Generated!</p>
          {gif && gif.filename && (
            <p style={{ fontSize: '11px', color: '#93c5fd', marginBottom: '0.5rem', wordBreak: 'break-all', fontFamily: 'monospace' }}>
              {gif.filename}
            </p>
          )}
        </div>
        
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ fontSize: '12px', color: '#fbbf24', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            ⚠️ Direct Preview Unavailable
          </p>
          <p style={{ fontSize: '10px', color: '#cbd5e1', lineHeight: '1.4' }}>
            The API response is missing direct download URLs. This indicates a deployment configuration issue 
            where files aren't being uploaded to RunComfy's storage system. Videos must be downloaded from the dashboard.
          </p>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <a 
            href={runcomfyRequestUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              padding: '0.75rem 1rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 'bold',
              textAlign: 'center',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            📥 Download Video from Dashboard →
          </a>
          
          <button
            onClick={() => {
              navigator.clipboard.writeText(requestId);
              alert('Request ID copied!');
            }}
            style={{
              padding: '0.5rem',
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '4px',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            📋 Copy Request ID
          </button>
        </div>
        
        <p style={{ fontSize: '9px', color: '#64748b', marginTop: '1rem', textAlign: 'center', fontStyle: 'italic' }}>
          Once RunComfy fixes the deployment configuration, videos will play directly in the browser.
        </p>
      </div>
    );
  }

  return (
    <video 
      src={videoUrl} 
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      muted
      loop
      controls
      onMouseEnter={(e) => e.target.play()}
      onMouseLeave={(e) => e.target.pause()}
    />
  );
};

const ResultsGallery = ({ results, onDelete, onClearAll }) => {
  // Returns { url, fileInfo } where fileInfo contains gif/image details if no direct URL
  const extractMediaInfo = (resultOrData) => {
    console.log('🔍 Extracting media info from:', resultOrData);
    
    // Handle case where we get the full result object {workflow, timestamp, data, inputs}
    const data = resultOrData.data || resultOrData;
    console.log('Working with data:', data);
    
    // Check if outputs is an ARRAY
    if (data.outputs && Array.isArray(data.outputs)) {
      console.log('Found outputs array:', data.outputs);
      for (const output of data.outputs) {
        const url = output.url || output.data || output.file_url || output.files?.[0]?.url;
        if (url) {
          console.log('✅ Extracted URL from outputs array:', url);
          return { url, fileInfo: output };
        }
      }
    } 
    // Check if outputs is an OBJECT (RunComfy often returns this)
    else if (data.outputs && typeof data.outputs === 'object') {
      console.log('Found outputs OBJECT:', data.outputs);
      // Iterate through all keys in the outputs object
      for (const [key, value] of Object.entries(data.outputs)) {
        console.log(`Checking outputs.${key}:`, value);
        
        // Check for 'gifs' array (videos)
        if (value && typeof value === 'object' && value.gifs && Array.isArray(value.gifs)) {
          console.log(`Found gifs array in outputs.${key}:`, value.gifs);
          for (const gif of value.gifs) {
            // According to RunComfy docs, the 'url' field contains the direct link to the file
            const url = gif.url || gif.data || gif.file_url;
            if (url) {
              console.log(`✅ Extracted direct URL from outputs.${key}.gifs:`, url);
              return { url, fileInfo: gif };
            }
            console.warn(`⚠️ No direct URL found in gif object:`, gif);
          }
        }
        
        // Check for 'images' array
        if (value && typeof value === 'object' && value.images && Array.isArray(value.images)) {
          console.log(`Found images array in outputs.${key}:`, value.images);
          for (const img of value.images) {
            // According to RunComfy docs, the 'url' field contains the direct link to the file
            const url = img.url || img.data || img.file_url;
            if (url) {
              console.log(`✅ Extracted direct URL from outputs.${key}.images:`, url);
              return { url, fileInfo: img };
            }
            console.warn(`⚠️ No direct URL found in image object:`, img);
          }
        }
        
        // If the value is an array, check each item
        if (Array.isArray(value)) {
          for (const item of value) {
            if (typeof item === 'object') {
              const url = item.url || item.data || item.file_url;
              if (url) {
                console.log(`✅ Extracted URL from outputs.${key}:`, url);
                return { url, fileInfo: item };
              }
            } else if (typeof item === 'string' && (item.startsWith('http') || item.startsWith('data:'))) {
              console.log(`✅ Extracted URL string from outputs.${key}:`, item);
              return { url: item, fileInfo: null };
            }
          }
        } 
        // If the value is a string URL
        else if (typeof value === 'string' && (value.startsWith('http') || value.startsWith('data:'))) {
          console.log(`✅ Extracted URL from outputs.${key}:`, value);
          return { url: value, fileInfo: null };
        }
        // If the value is an object with url property
        else if (typeof value === 'object' && value !== null) {
          const url = value.url || value.data || value.file_url;
          if (url) {
            console.log(`✅ Extracted URL from outputs.${key} object:`, url);
            return { url, fileInfo: value };
          }
        }
      }
    } 
    else if (data.output) {
      const url = data.output.url || data.output.data || data.output.file_url;
      if (url) {
        console.log('✅ Extracted URL from output:', url);
        return { url, fileInfo: data.output };
      }
    } else if (data.output_url) {
      console.log('✅ Extracted URL from output_url:', data.output_url);
      return { url: data.output_url, fileInfo: null };
    } else if (data.result && data.result.outputs) {
      console.log('Found result.outputs:', data.result.outputs);
      // Recursively call with result object
      return extractMediaInfo(data.result);
    }
    
    console.warn('❌ No media URL found in data');
    console.log('Full data structure:', JSON.stringify(data, null, 2));
    return { url: null, fileInfo: null };
  };

  // Legacy wrapper that returns just the URL (for backward compatibility)
  const extractMediaUrl = (resultOrData) => {
    const result = extractMediaInfo(resultOrData);
    if (typeof result === 'string') return result; // Old format
    return result?.url || null; // New format
  };

  const handleDownload = async (result) => {
    const mediaInfo = extractMediaInfo(result.data);
    const url = typeof mediaInfo === 'string' ? mediaInfo : mediaInfo?.url;
    if (!url) return;
    
    const isVideo = result.workflow.includes('control');
    const ext = isVideo ? 'mp4' : 'png';
    const filename = `${result.workflow}_${new Date(result.timestamp).getTime()}.${ext}`;
    
    await downloadFile(url, filename);
  };

  if (results.length === 0) {
    return (
      <div style={{ 
        padding: '3rem', 
        textAlign: 'center', 
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '16px',
        color: 'white'
      }}>
        <h3>No results yet</h3>
        <p>Your generated images and videos will appear here</p>
      </div>
    );
  }

  return (
    <div className="results-gallery">
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{ color: 'white', margin: 0 }}>📊 Results Gallery ({results.length})</h2>
        <button 
          onClick={onClearAll}
          className="btn btn-secondary"
          style={{ background: '#dc3545', color: 'white' }}
        >
          Clear All
        </button>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '1.5rem'
      }}>
        {results.map((result, index) => {
          const mediaInfo = extractMediaInfo(result.data);
          const mediaUrl = typeof mediaInfo === 'string' ? mediaInfo : mediaInfo?.url;
          const fileInfo = typeof mediaInfo === 'object' ? mediaInfo?.fileInfo : null;
          const isVideo = result.workflow.includes('control') || 
                         result.workflow === 'facecontrol' || 
                         result.workflow === 'posecontrol';
          
          return (
            <div key={result.timestamp || index} style={{
              background: 'white',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              transition: 'transform 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {/* Media Preview */}
              <div style={{ 
                width: '100%', 
                height: '250px', 
                background: '#000',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {fileInfo && !mediaUrl ? (
                  // Use VideoWithFallback when we have file info but no direct URL
                  <VideoWithFallback result={result} gif={fileInfo} />
                ) : mediaUrl && mediaUrl.includes('/result') ? (
                  // If mediaUrl is a /result endpoint, refetch the actual video
                  <VideoWithFallback result={result} gif={null} resultEndpointUrl={mediaUrl} />
                ) : mediaUrl ? (
                  isVideo ? (
                    <video 
                      src={mediaUrl} 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }}
                      muted
                      loop
                      controls
                      onMouseEnter={(e) => e.target.play()}
                      onMouseLeave={(e) => e.target.pause()}
                    />
                  ) : (
                    <img 
                      src={mediaUrl} 
                      alt="Result"
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }}
                    />
                  )
                ) : (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    height: '100%',
                    color: 'white',
                    fontSize: '14px'
                  }}>
                    No preview available
                  </div>
                )}
                
                {/* Workflow badge */}
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  background: 'rgba(102, 126, 234, 0.9)',
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {result.workflow}
                </div>
              </div>

              {/* Info */}
              <div style={{ padding: '1rem' }}>
                <div style={{ 
                  fontSize: '12px', 
                  color: '#666',
                  marginBottom: '0.5rem'
                }}>
                  {new Date(result.timestamp).toLocaleString()}
                </div>

                {/* Inputs info */}
                {result.inputs && (
                  <div style={{ 
                    marginBottom: '0.75rem',
                    padding: '0.5rem',
                    background: '#f5f5f5',
                    borderRadius: '6px',
                    fontSize: '13px'
                  }}>
                    <strong>Prompt:</strong> {result.inputs.prompt || 'N/A'}
                  </div>
                )}

                {/* Media URL display */}
                {mediaUrl && (
                  <div style={{ 
                    marginTop: '0.5rem',
                    padding: '0.5rem',
                    background: '#f0f0f0',
                    borderRadius: '4px',
                    fontSize: '11px',
                    wordBreak: 'break-all'
                  }}>
                    <strong>URL:</strong> {mediaUrl}
                  </div>
                )}

                {/* Actions */}
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem',
                  marginTop: '0.75rem'
                }}>
                  {mediaUrl && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(mediaUrl);
                          alert('URL copied to clipboard!');
                        }}
                        className="btn btn-secondary"
                        style={{ 
                          padding: '0.5rem',
                          fontSize: '13px',
                          minWidth: '40px'
                        }}
                        title="Copy URL"
                      >
                        📋
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(mediaUrl, '_blank');
                        }}
                        className="btn btn-secondary"
                        style={{ 
                          flex: 1,
                          padding: '0.5rem',
                          fontSize: '13px'
                        }}
                      >
                        Open
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(result);
                        }}
                        className="btn btn-primary"
                        style={{ 
                          flex: 1,
                          padding: '0.5rem',
                          fontSize: '13px'
                        }}
                      >
                        Download
                      </button>
                    </>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(result.timestamp);
                    }}
                    className="btn btn-secondary"
                    style={{ 
                      background: '#dc3545',
                      color: 'white',
                      padding: '0.5rem',
                      fontSize: '13px',
                      minWidth: '40px'
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ResultsGallery;

