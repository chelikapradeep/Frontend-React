import React, { useState, useEffect } from 'react';

const PlanSelection = ({ applicationId, caseNumber, onSuccess, isAccessible, isCompleted }) => {
  const [plans, setPlans] = useState({});
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAccessible) {
      fetch('http://localhost:5054/api/plans')
        .then(r => r.json())
        .then(obj => setPlans(obj))
        .catch(() => setError('Failed to load plans'));
    }
  }, [isAccessible]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedPlanId) { setError('Select a Plan'); return; }
    setLoading(true);
    const payload = {
      applicationId: Number(applicationId),
      caseNumber: Number(caseNumber),
      planId: Number(selectedPlanId),
      planName: plans[selectedPlanId]
    };
    try {
      const res = await fetch('http://localhost:5054/api/plans/selection', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (res.ok) onSuccess(payload);
      else setError('Submission failed');
    } catch { setError('Network error'); }
    setLoading(false);
  };

  if (!isAccessible) return (
    <div className="component-card locked"><h3>Plan Selection</h3><p>Complete previous step!</p></div>
  );

  return (
    <div className="component-card">
      <h3>Plan Selection</h3>
      {isCompleted && (
        <div className="alert alert-success">
          <strong>✓ Plan selected successfully!</strong> Selected: {plans[selectedPlanId]}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="form-group">
          <label className="form-label">Case Number</label>
          <input className="form-control" value={caseNumber} disabled />
        </div>
        <div className="form-group">
          <label className="form-label">Plan</label>
          <select 
            className="form-control" 
            value={selectedPlanId} 
            onChange={e => setSelectedPlanId(e.target.value)} 
            disabled={loading || isCompleted}
          >
            <option value="">Select Plan</option>
            {Object.entries(plans).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </div>
        <button 
          className="btn btn-primary" 
          disabled={loading || isCompleted}
        >
          {loading ? 'Saving...' : isCompleted ? 'Plan Saved' : 'Save Plan Selection'}
        </button>
      </form>
    </div>
  );
};

export default PlanSelection;