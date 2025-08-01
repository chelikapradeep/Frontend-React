import React, { useState } from 'react';

const CreateCase = ({ onSuccess, isAccessible, isCompleted }) => {
  const [applicationId, setApplicationId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!applicationId.trim()) {
      setError('Application ID is required');
      return;
    }
    setLoading(true); setError('');
    try {
      const res = await fetch(`http://localhost:5053/api/ar/citizen/${applicationId}`);
      if (res.ok) {
        onSuccess(applicationId.trim());
      } else setError('Invalid Application ID');
    } catch {
      setError('Network error');
    }
    setLoading(false);
  };

  if (!isAccessible) return (
    <div className="component-card locked"><h3>Create Case</h3><p>Not accessible yet.</p></div>
  );

  return (
    <div className="component-card">
      <h3>Create Case</h3>
      {isCompleted && (
        <div className="alert alert-success">
          <strong>✓ Case created successfully!</strong> Application ID: {applicationId}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        {!!error && <div className="alert alert-danger">{error}</div>}
        <div className="form-group">
          <label className="form-label">Application ID</label>
          <input
            type="number"
            className="form-control"
            value={applicationId}
            onChange={e => setApplicationId(e.target.value)}
            placeholder="Enter Application ID"
            disabled={loading || isCompleted}
          />
        </div>
        <button 
          className="btn btn-primary" 
          disabled={loading || isCompleted}
        >
          {loading ? 'Validating...' : isCompleted ? 'Case Created' : 'Create Case'}
        </button>
      </form>
    </div>
  );
};

export default CreateCase;