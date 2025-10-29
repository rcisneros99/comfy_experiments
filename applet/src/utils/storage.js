// Local storage utilities for persisting workflow results

const STORAGE_KEY = 'comfy_workflow_results';
const MAX_RESULTS = 50; // Keep last 50 results

export const saveResult = (result) => {
  try {
    const existing = getResults();
    const newResults = [result, ...existing].slice(0, MAX_RESULTS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newResults));
    return true;
  } catch (err) {
    console.error('Failed to save result:', err);
    return false;
  }
};

export const getResults = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (err) {
    console.error('Failed to load results:', err);
    return [];
  }
};

export const clearResults = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (err) {
    console.error('Failed to clear results:', err);
    return false;
  }
};

export const deleteResult = (timestamp) => {
  try {
    const existing = getResults();
    const filtered = existing.filter(r => r.timestamp !== timestamp);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (err) {
    console.error('Failed to delete result:', err);
    return false;
  }
};

// Download a file from URL
export const downloadFile = async (url, filename) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    window.URL.revokeObjectURL(blobUrl);
    return true;
  } catch (err) {
    console.error('Failed to download file:', err);
    return false;
  }
};

