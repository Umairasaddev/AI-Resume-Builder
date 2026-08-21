import React, { useState } from 'react';

function App() {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setAnalysis('');

    try {
      // Yeh line seedha aapke Python server (FastAPI) ko hit karegi
      const response = await fetch('http://127.0.0.1:8000/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: jobDescription }),
      });

      const data = await response.json();

      if (response.ok) {
        setAnalysis(data.analysis);
      } else {
        setError(data.detail || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to backend server. Make sure your Uvicorn server is running!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#1e293b' }}>AI Resume Builder</h1>
        
      </header>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: '#334155' }}>
            Paste Job Description Here:
          </label>
          <textarea
            rows="8"
            style={{ 
              width: '100%', 
              
              padding: '12px', 
              borderRadius: '6px', 
              border: '1px solid #cbd5e1', 
              fontSize: '16px',
              boxSizing: 'border-box'
            }}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="e.g., Looking for a Software Engineer with experience in Python, FastAPI, and SQL..."
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: '#2563eb',
            color: 'white',
            padding: '14px 28px',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
            width: '100%',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? 'Analyzing Job with OpenAI...' : 'Analyze Job Description'}
        </button>
      </form>

      {error && (
        <div style={{ marginTop: '20px', color: '#991b1b', backgroundColor: '#fee2e2', padding: '15px', borderRadius: '6px', border: '1px solid #fca5a5' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {analysis && (
        <div style={{ marginTop: '30px', backgroundColor: '#f8fafc', padding: '25px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ color: '#0f172a', marginTop: 0, borderBottom: '2px solid #cbd5e1', paddingBottom: '10px' }}>AI Analysis Result:</h2>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit', lineHeight: '1.7', color: '#334155', fontSize: '15px' }}>
            {analysis}
          </pre>
        </div>
      )}
    </div>
  );
}

export default App;