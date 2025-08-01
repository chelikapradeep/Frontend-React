import React, { useState } from 'react';

const EducationDetails = ({ caseNumber, onSuccess, isAccessible, isCompleted }) => {
  const [highestQualification, setHighestQualification] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [university, setUniversity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); 
    setError('');
    const payload = {
      caseNumber: Number(caseNumber),
      highestQualification,
      graduationYear: Number(graduationYear),
      university
    };
    try {
      const res = await fetch('http://localhost:5054/api/education', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload)
      });
      if (res.ok) onSuccess(payload);
      else setError('Failed to save education');
    } catch { 
      setError('Network error'); 
    }
    setLoading(false);
  };

  if (!isAccessible) return (
    <div className="component-card locked"><h3>Education Details</h3><p>Complete previous steps!</p></div>
  );

  return (
    <div className="component-card">
      <h3>Education Details</h3>
      {isCompleted && (
        <div className="alert alert-success">
          <strong>✓ Education details saved successfully!</strong>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        {!!error && <div className="alert alert-danger">{error}</div>}
        <div className="form-group">
          <label>Highest Qualification</label>
          <input 
            type="text" 
            className="form-control" 
            value={highestQualification} 
            onChange={e => setHighestQualification(e.target.value)}
            disabled={isCompleted}
          />
        </div>
        <div className="form-group">
          <label>Graduation Year</label>
          <input 
            type="number" 
            className="form-control" 
            value={graduationYear} 
            onChange={e => setGraduationYear(e.target.value)} 
            min="1950" 
            max="2030"
            disabled={isCompleted}
          />
        </div>
        <div className="form-group">
          <label>University</label>
          <input 
            type="text" 
            className="form-control" 
            value={university} 
            onChange={e => setUniversity(e.target.value)}
            disabled={isCompleted}
          />
        </div>
        <button 
          className="btn btn-primary" 
          disabled={loading || isCompleted}
        >
          {loading ? 'Saving...' : isCompleted ? 'Education Saved' : 'Save Education'}
        </button>
      </form>
    </div>
  );
};

export default EducationDetails;