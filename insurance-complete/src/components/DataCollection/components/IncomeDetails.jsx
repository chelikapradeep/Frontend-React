import React, { useState } from 'react';

const IncomeDetails = ({ caseNumber, onSuccess, isAccessible, isCompleted }) => {
  const [salaryIncome, setSalaryIncome] = useState('');
  const [propertyIncome, setPropertyIncome] = useState('');
  const [rentIncome, setRentIncome] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setError(''); 
    setLoading(true);
    const payload = {
      caseNumber: Number(caseNumber),
      salaryIncome: parseFloat(salaryIncome) || 0,
      propertyIncome: parseFloat(propertyIncome) || 0,
      rentIncome: parseFloat(rentIncome) || 0
    };
    try {
      const res = await fetch('http://localhost:5054/api/income', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload)
      });
      if (res.ok) onSuccess(payload);
      else setError('Failed to save income');
    } catch { 
      setError('Network error'); 
    }
    setLoading(false);
  };

  if (!isAccessible) return (
    <div className="component-card locked"><h3>Income Details</h3><p>Complete previous steps!</p></div>
  );

  return (
    <div className="component-card">
      <h3>Income Details</h3>
      {isCompleted && (
        <div className="alert alert-success">
          <strong>✓ Income details saved successfully!</strong>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        {!!error && <div className="alert alert-danger">{error}</div>}
        <div className="form-group">
          <label>Salary Income</label>
          <input 
            type="number" 
            className="form-control" 
            value={salaryIncome} 
            onChange={e => setSalaryIncome(e.target.value)} 
            min="0" 
            disabled={isCompleted}
          />
        </div>
        <div className="form-group">
          <label>Property Income</label>
          <input 
            type="number" 
            className="form-control" 
            value={propertyIncome} 
            onChange={e => setPropertyIncome(e.target.value)} 
            min="0" 
            disabled={isCompleted}
          />
        </div>
        <div className="form-group">
          <label>Rent Income</label>
          <input 
            type="number" 
            className="form-control" 
            value={rentIncome} 
            onChange={e => setRentIncome(e.target.value)} 
            min="0" 
            disabled={isCompleted}
          />
        </div>
        <button 
          className="btn btn-primary" 
          disabled={loading || isCompleted}
        >
          {loading ? 'Saving...' : isCompleted ? 'Income Saved' : 'Save Income'}
        </button>
      </form>
    </div>
  );
};

export default IncomeDetails;