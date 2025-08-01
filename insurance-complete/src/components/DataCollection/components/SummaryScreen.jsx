import React, { useState } from 'react';

const SummaryScreen = ({ caseNumber, allData, isAccessible, onFinalSubmit }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFinalSubmit = async () => {
    setLoading(true); 
    setError('');
    try {
      // Instead of calling API, use the parent's navigation function
      onFinalSubmit();
    } catch { 
      setError('Navigation error'); 
    }
    setLoading(false);
  };

  if (!isAccessible) return (
    <div className="component-card locked"><h3>Summary</h3><p>Complete all previous steps!</p></div>
  );

  return (
    <div className="component-card">
      <h3>Summary Screen</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="summary-section">
        <h4>Case Information</h4>
        <p><strong>Case Number:</strong> {caseNumber}</p>
      </div>
      
      <div className="summary-section">
        <h4>Selected Plan</h4>
        <p><strong>Plan Name:</strong> {allData.planData?.planName || 'Not selected'}</p>
        <p><strong>Plan ID:</strong> {allData.planData?.planId || 'N/A'}</p>
      </div>
      
      <div className="summary-section">
        <h4>Income Details</h4>
        <p><strong>Salary Income:</strong> ${allData.incomeData?.salaryIncome || 0}</p>
        <p><strong>Property Income:</strong> ${allData.incomeData?.propertyIncome || 0}</p>
        <p><strong>Rent Income:</strong> ${allData.incomeData?.rentIncome || 0}</p>
        <p><strong>Total Income:</strong> ${
          (allData.incomeData?.salaryIncome || 0) + 
          (allData.incomeData?.propertyIncome || 0) + 
          (allData.incomeData?.rentIncome || 0)
        }</p>
      </div>
      
      <div className="summary-section">
        <h4>Education Details</h4>
        <p><strong>Highest Qualification:</strong> {allData.educationData?.highestQualification || 'Not provided'}</p>
        <p><strong>Graduation Year:</strong> {allData.educationData?.graduationYear || 'Not provided'}</p>
        <p><strong>University:</strong> {allData.educationData?.university || 'Not provided'}</p>
      </div>
      
      <div className="summary-section">
        <h4>Children Information</h4>
        {allData.kidsData && allData.kidsData.length > 0 ? (
          allData.kidsData.map((kid, i) => (
            <div key={i} style={{ marginBottom: '10px', padding: '10px', background: '#f8f9fa', borderRadius: '4px' }}>
              <strong>Child {i + 1}:</strong> {kid.childrenName} - Age: {kid.childrenAge}, SSN: {kid.childrenSSN}
            </div>
          ))
        ) : (
          <p>No children information provided</p>
        )}
        <p><strong>Total Children:</strong> {allData.kidsData?.length || 0}</p>
      </div>
      
      <div style={{ textAlign: 'center', marginTop: '30px' }}>
        <button 
          className="btn btn-primary" 
          disabled={loading} 
          onClick={handleFinalSubmit}
          style={{ 
            fontSize: '18px', 
            padding: '15px 30px', 
            backgroundColor: '#28a745',
            borderColor: '#28a745'
          }}
        >
          {loading ? 'Processing...' : 'Proceed to Eligibility Determination'}
        </button>
      </div>
      
      <div style={{ marginTop: '15px', textAlign: 'center', color: '#666', fontSize: '14px' }}>
        <p>By clicking the button above, you will be redirected to the Eligibility Determination page.</p>
      </div>
    </div>
  );
};

export default SummaryScreen;