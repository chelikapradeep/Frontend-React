import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './EligibilityDetermination.css';

const EligibilityDetermination = () => {
  const navigate = useNavigate();
  const [caseNumber, setCaseNumber] = useState('');
  const [currentCaseDetails, setCurrentCaseDetails] = useState(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  const [eligibilityMessage, setEligibilityMessage] = useState('');
  const [error, setError] = useState('');

  // Base API URL
  const API_BASE_URL = 'http://localhost:5055';

  // Check eligibility for specific case number
  const checkEligibility = async () => {
    if (!caseNumber) {
      setError('Please enter a case number');
      return;
    }

    setCheckingEligibility(true);
    setEligibilityMessage('');
    setError('');
    setCurrentCaseDetails(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/eligibility/${caseNumber}`);
      if (response.ok) {
        const data = await response.json();
        setCurrentCaseDetails(data);
        setEligibilityMessage(`Eligibility determined for case ${caseNumber}`);
      } else {
        setError(`Failed to check eligibility for case ${caseNumber}`);
      }
    } catch (error) {
      console.error('Error checking eligibility:', error);
      setError(`Error checking eligibility for case ${caseNumber}`);
    } finally {
      setCheckingEligibility(false);
    }
  };

  // Navigate to correspondence page
  const proceedToCorrespondence = () => {
    navigate('/correspondence');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) return 'N/A';
    return `$${amount.toFixed(2)}`;
  };

  const resetForm = () => {
    setCaseNumber('');
    setCurrentCaseDetails(null);
    setEligibilityMessage('');
    setError('');
  };

  return (
    <div className="eligibility-determination-container">
      <div className="eligibility-content">
        <h2 className="mb-4">Eligibility Determination</h2>
        
        {/* Case Number Input and Check Eligibility Button */}
        <div className="card mb-4 pb-3 pt-2 px-2">
          <div className="card-body">
            <div className="row align-items-end">
              <div className="col-md-6">
                <label htmlFor="caseNumber" className="form-label">Case Number</label>
                <input
                  type="number"
                  className="form-control"
                  id="caseNumber"
                  value={caseNumber}
                  onChange={(e) => setCaseNumber(e.target.value)}
                  placeholder="Enter case number"
                  min="1"
                />
              </div>
              <div className="col-md-6">
                <button
                  className="btn btn-primary me-2"
                  onClick={checkEligibility}
                  disabled={checkingEligibility}
                >
                  {checkingEligibility ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Checking...
                    </>
                  ) : (
                    'Determine Eligibility'
                  )}
                </button>
                {currentCaseDetails && (
                  <button
                    className="btn btn-secondary"
                    onClick={resetForm}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="alert alert-danger mt-4" role="alert">
                <strong>Error:</strong> {error}
              </div>
            )}

            {/* Success Message */}
            {eligibilityMessage && !error && (
              <div className="alert alert-success mt-4" role="alert">
                <strong>Success:</strong> {eligibilityMessage}
              </div>
            )}
          </div>
        </div>

        {/* Case Details Display - Only shows after successful eligibility check */}
        {currentCaseDetails && (
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Eligibility Details for Case #{caseNumber}</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <strong>Plan Name:</strong>
                    <p className="mb-0">{currentCaseDetails.planName || 'N/A'}</p>
                  </div>
                  <div className="mb-3">
                    <strong>Plan Status:</strong>
                    <p className="mb-0">
                      <span className={`badge ${currentCaseDetails.planStatus === 'Approved' ? 'bg-success' : 'bg-danger'}`}>
                        {currentCaseDetails.planStatus || 'N/A'}
                      </span>
                    </p>
                  </div>
                  <div className="mb-3">
                    <strong>Benefit Amount:</strong>
                    <p className="mb-0">{formatAmount(currentCaseDetails.benefitAmt)}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <strong>Plan Start Date:</strong>
                    <p className="mb-0">{formatDate(currentCaseDetails.planStartDate)}</p>
                  </div>
                  <div className="mb-3">
                    <strong>Plan End Date:</strong>
                    <p className="mb-0">{formatDate(currentCaseDetails.planEndDate)}</p>
                  </div>
                  <div className="mb-3">
                    <strong>Denial Reason:</strong>
                    <p className="mb-0">{currentCaseDetails.denialReason || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Proceed to Correspondence Button */}
              <div className="mt-4 border-top pt-3">
                <button
                  className="btn btn-success"
                  onClick={proceedToCorrespondence}
                >
                  Proceed to Correspondence
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EligibilityDetermination;