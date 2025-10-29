import React, { useState } from 'react';

const AddManualResult = ({ onAdd }) => {
  const [url, setUrl] = useState('');
  const [workflow, setWorkflow] = useState('facecontrol');
  const [prompt, setPrompt] = useState('');

  const handleAdd = () => {
    if (!url) {
      alert('Please enter a result URL');
      return;
    }

    const result = {
      workflow: workflow,
      timestamp: new Date().toISOString(),
      data: {
        outputs: [
          {
            url: url,
            type: workflow.includes('control') ? 'video' : 'image'
          }
        ]
      },
      inputs: {
        prompt: prompt || 'Manual entry'
      }
    };

    onAdd(result);
    setUrl('');
    setPrompt('');
    alert('Result added to gallery!');
  };

  return (
    <div style={{ 
      background: 'white', 
      padding: '1.5rem', 
      borderRadius: '12px',
      marginBottom: '2rem',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ marginBottom: '1rem', color: '#667eea' }}>➕ Add Previous Result</h3>
      
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
          Result URL (video or image)
        </label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..."
          style={{ 
            width: '100%', 
            padding: '0.75rem', 
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
          Workflow Type
        </label>
        <select
          value={workflow}
          onChange={(e) => setWorkflow(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '0.75rem', 
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        >
          <option value="facecontrol">Face Control</option>
          <option value="posecontrol">Pose Control</option>
          <option value="inpaint">Inpaint</option>
        </select>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
          Prompt (optional)
        </label>
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter the prompt used..."
          style={{ 
            width: '100%', 
            padding: '0.75rem', 
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        />
      </div>

      <button
        onClick={handleAdd}
        className="btn btn-primary"
        style={{ width: '100%' }}
      >
        Add to Gallery
      </button>
    </div>
  );
};

export default AddManualResult;

