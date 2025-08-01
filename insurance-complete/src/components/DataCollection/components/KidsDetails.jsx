import React, { useState } from 'react';

const KidsDetails = ({ caseNumber, onSuccess, isAccessible, isCompleted }) => {
  const [kids, setKids] = useState([]);
  const [currentKid, setCurrentKid] = useState({
    childrenName: '',
    childrenAge: '',
    childrenSSN: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field, value) => setCurrentKid(prev => ({ ...prev, [field]: value }));

  const addKid = async () => {
    if (!currentKid.childrenName || !currentKid.childrenAge || !currentKid.childrenSSN) {
      setError('All fields required');
      return;
    }
    setLoading(true); 
    setError('');
    const payload = {
      caseNumber: Number(caseNumber),
      ...currentKid,
      childrenAge: Number(currentKid.childrenAge),
      childrenSSN: String(currentKid.childrenSSN)
    };
    try {
      const res = await fetch('http://localhost:5054/api/children', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setKids(prev => [...prev, currentKid]);
        setCurrentKid({ childrenName: '', childrenAge: '', childrenSSN: '' });
      } else setError('Failed to add child');
    } catch { 
      setError('Network error'); 
    }
    setLoading(false);
  };

  const handleNext = () => onSuccess(kids);

  if (!isAccessible) return (
    <div className="component-card locked"><h3>Kids Details</h3><p>Not available yet.</p></div>
  );

  return (
    <div className="component-card">
      <h3>Kids Details</h3>
      {isCompleted && (
        <div className="alert alert-success">
          <strong>✓ Kids details saved successfully!</strong> {kids.length} child(ren) added.
        </div>
      )}
      
      {kids.length > 0 && (
        <div className="kids-section">
          <h4>Added Children</h4>
          {kids.map((kid, i) => (
            <div key={i} className="kid-entry">
              <strong>{kid.childrenName}</strong> - Age: {kid.childrenAge}, SSN: {kid.childrenSSN}
            </div>
          ))}
        </div>
      )}
      
      {!isCompleted && (
        <div className="kids-section">
          {error && <div className="alert alert-danger">{error}</div>}
          <h4>Add Child</h4>
          <div className="row">
            <div className="col">
              <div className="form-group">
                <label>Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={currentKid.childrenName}
                  onChange={e => handleInputChange('childrenName', e.target.value)} 
                />
              </div>
            </div>
            <div className="col">
              <div className="form-group">
                <label>Age</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={currentKid.childrenAge}
                  onChange={e => handleInputChange('childrenAge', e.target.value)} 
                  min="0" 
                  max="18" 
                />
              </div>
            </div>
          </div>
          <div className="form-group">
            <label>Child SSN</label>
            <input 
              type="text" 
              className="form-control" 
              value={currentKid.childrenSSN}
              onChange={e => handleInputChange('childrenSSN', e.target.value)} 
            />
          </div>
          <button 
            type="button" 
            className="btn btn-success" 
            onClick={addKid} 
            disabled={loading}
          >
            {loading ? 'Adding...' : 'Add Child'}
          </button>
        </div>
      )}
      
      <button 
        type="button" 
        className="btn btn-primary" 
        onClick={handleNext} 
        style={{ marginTop: 20 }}
        disabled={isCompleted}
      >
        {isCompleted ? 'Kids Details Completed' : 'Continue to Summary'}
      </button>
    </div>
  );
};

export default KidsDetails;