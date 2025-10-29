import React, { useState } from 'react';

const API_KEY = import.meta.env.VITE_RUNCOMFY_API_KEY;

const APIDiagnostics = () => {
  const [testUrl, setTestUrl] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const testAPIKey = async () => {
    setLoading(true);
    setError('');
    setTestResult(null);

    try {
      console.log('🔍 Testing API Key:', API_KEY ? `${API_KEY.substring(0, 8)}...${API_KEY.substring(API_KEY.length - 4)}` : 'NOT SET');
      
      // Try to hit a simple endpoint
      const testUrl = 'https://api.runcomfy.net/prod/v1/deployments/4b179577-10d9-4309-bf61-af0e1472945d/inference';
      
      const response = await fetch(testUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          overrides: {
            "413": { "inputs": { "image": "data:image/png;base64,test" } },
            "555": { "inputs": { "video": "data:video/mp4;base64,test" } },
            "558": { "inputs": { "prompt": "test" } }
          }
        }),
      });

      const data = await response.json();
      
      setTestResult({
        status: response.status,
        ok: response.ok,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: data
      });
      
      console.log('✅ API Test Result:', {
        status: response.status,
        ok: response.ok,
        data
      });
    } catch (err) {
      setError(`API Test Failed: ${err.message}`);
      console.error('❌ API Test Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const testResultUrl = async () => {
    if (!testUrl) {
      setError('Please enter a result URL to test');
      return;
    }

    setLoading(true);
    setError('');
    setTestResult(null);

    try {
      console.log('🔍 Fetching from URL:', testUrl);
      console.log('🔑 Using API Key:', API_KEY ? `${API_KEY.substring(0, 8)}...${API_KEY.substring(API_KEY.length - 4)}` : 'NOT SET');
      
      // Test WITH auth
      const responseWithAuth = await fetch(testUrl, {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
        },
      });

      const dataWithAuth = await responseWithAuth.json();
      
      // Test WITHOUT auth (to see if it's public)
      let dataWithoutAuth = null;
      try {
        const responseNoAuth = await fetch(testUrl);
        dataWithoutAuth = await responseNoAuth.json();
      } catch (e) {
        dataWithoutAuth = { error: 'Failed without auth', message: e.message };
      }
      
      setTestResult({
        url: testUrl,
        withAuth: {
          status: responseWithAuth.status,
          ok: responseWithAuth.ok,
          statusText: responseWithAuth.statusText,
          headers: Object.fromEntries(responseWithAuth.headers.entries()),
          body: dataWithAuth
        },
        withoutAuth: {
          body: dataWithoutAuth
        }
      });
      
      console.log('✅ URL Test Result (WITH AUTH):', dataWithAuth);
      console.log('📝 URL Test Result (WITHOUT AUTH):', dataWithoutAuth);
    } catch (err) {
      setError(`URL Test Failed: ${err.message}`);
      console.error('❌ URL Test Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const testVideoUrl = async () => {
    if (!testUrl) {
      setError('Please enter a video URL to test');
      return;
    }

    setLoading(true);
    setError('');
    setTestResult(null);

    try {
      console.log('🎥 Testing video URL access:', testUrl);
      
      // Test if the video URL is accessible
      const response = await fetch(testUrl, {
        method: 'HEAD', // Just check if accessible
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
        },
      });

      const responseNoAuth = await fetch(testUrl, { method: 'HEAD' });
      
      setTestResult({
        url: testUrl,
        withAuth: {
          status: response.status,
          ok: response.ok,
          headers: Object.fromEntries(response.headers.entries()),
          accessible: response.ok
        },
        withoutAuth: {
          status: responseNoAuth.status,
          ok: responseNoAuth.ok,
          accessible: responseNoAuth.ok
        }
      });
      
      console.log('✅ Video URL accessible WITH auth:', response.ok);
      console.log('✅ Video URL accessible WITHOUT auth:', responseNoAuth.ok);
    } catch (err) {
      setError(`Video URL Test Failed: ${err.message}`);
      console.error('❌ Video Test Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      borderRadius: '16px',
      marginBottom: '2rem',
      color: 'white'
    }}>
      <h2 style={{ marginBottom: '1.5rem' }}>🔧 API Diagnostics</h2>
      
      <div style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}>
        <strong>Current API Key:</strong> {API_KEY ? `${API_KEY.substring(0, 8)}...${API_KEY.substring(API_KEY.length - 4)}` : '❌ NOT SET'}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Test 1: API Key */}
        <div>
          <button 
            onClick={testAPIKey}
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {loading ? '⏳ Testing...' : '1️⃣ Test API Key & Connection'}
          </button>
          <p style={{ fontSize: '12px', marginTop: '0.5rem', opacity: 0.8 }}>
            Sends a test inference request to verify your API key works
          </p>
        </div>

        {/* Test 2: Result URL */}
        <div>
          <input
            type="text"
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            placeholder="Paste a result_url here (e.g., https://api.runcomfy.net/.../result)"
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '8px',
              border: '2px solid rgba(255,255,255,0.3)',
              marginBottom: '0.5rem',
              fontSize: '13px'
            }}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={testResultUrl}
              disabled={loading || !testUrl}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {loading ? '⏳ Testing...' : '2️⃣ Test Result URL'}
            </button>
            <button 
              onClick={testVideoUrl}
              disabled={loading || !testUrl}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {loading ? '⏳ Testing...' : '3️⃣ Test Video URL'}
            </button>
          </div>
          <p style={{ fontSize: '12px', marginTop: '0.5rem', opacity: 0.8 }}>
            Tests if the URL is accessible with/without auth headers
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            background: '#dc3545',
            padding: '1rem',
            borderRadius: '8px',
            marginTop: '1rem'
          }}>
            <strong>❌ Error:</strong> {error}
          </div>
        )}

        {/* Result Display */}
        {testResult && (
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '1rem',
            borderRadius: '8px',
            marginTop: '1rem',
            maxHeight: '500px',
            overflowY: 'auto'
          }}>
            <h3 style={{ marginBottom: '1rem' }}>📊 Test Results:</h3>
            <pre style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '1rem',
              borderRadius: '8px',
              fontSize: '11px',
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              {JSON.stringify(testResult, null, 2)}
            </pre>

            {/* Quick Analysis */}
            {testResult.withAuth && (
              <div style={{
                marginTop: '1rem',
                padding: '1rem',
                background: testResult.withAuth.ok ? 'rgba(40, 167, 69, 0.3)' : 'rgba(220, 53, 69, 0.3)',
                borderRadius: '8px'
              }}>
                <strong>{testResult.withAuth.ok ? '✅ SUCCESS' : '❌ FAILED'}</strong>
                <p style={{ fontSize: '13px', marginTop: '0.5rem' }}>
                  Status: {testResult.withAuth.status} {testResult.withAuth.statusText}
                </p>
                {testResult.withAuth.body && testResult.withAuth.body.outputs && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <p><strong>🎬 Found outputs:</strong></p>
                    {Array.isArray(testResult.withAuth.body.outputs) ? (
                      testResult.withAuth.body.outputs.map((output, i) => (
                        <div key={i} style={{ 
                          marginTop: '0.5rem',
                          padding: '0.5rem',
                          background: 'rgba(0,0,0,0.2)',
                          borderRadius: '4px',
                          fontSize: '11px',
                          wordBreak: 'break-all'
                        }}>
                          <strong>Output {i + 1}:</strong><br />
                          Type: {output.type}<br />
                          URL: {output.url || 'N/A'}
                        </div>
                      ))
                    ) : (
                      <div style={{ 
                        marginTop: '0.5rem',
                        padding: '0.5rem',
                        background: 'rgba(0,0,0,0.2)',
                        borderRadius: '4px',
                        fontSize: '11px',
                        wordBreak: 'break-all'
                      }}>
                        <strong>⚠️ Outputs is an OBJECT, not an array!</strong><br />
                        {Object.entries(testResult.withAuth.body.outputs).map(([key, value]) => (
                          <div key={key} style={{ marginTop: '0.5rem' }}>
                            <strong>{key}:</strong><br />
                            {typeof value === 'object' ? (
                              <>
                                {Array.isArray(value) ? (
                                  value.map((item, i) => (
                                    <div key={i} style={{ marginLeft: '1rem', marginTop: '0.25rem' }}>
                                      {typeof item === 'object' ? (
                                        <>Type: {item.type}<br />URL: {item.url || item.data || 'N/A'}</>
                                      ) : (
                                        String(item)
                                      )}
                                    </div>
                                  ))
                                ) : (
                                  <pre style={{ margin: 0, marginLeft: '1rem' }}>{JSON.stringify(value, null, 2)}</pre>
                                )}
                              </>
                            ) : (
                              <span style={{ marginLeft: '1rem' }}>{String(value)}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default APIDiagnostics;

