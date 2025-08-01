import React, { useState } from 'react';

const CreateAccount = () => {
  const [formData, setFormData] = useState({
    caseWorkerName: '',
    caseWorkerEmail: '',
    caseWorkerMobile: '',
    caseWorkerGender: 'Male',
    caseworkerDob: '',
    caseWorkerSSN: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const validateForm = () => {
    if (!formData.caseWorkerName.trim()) {
      setError('Full name is required');
      return false;
    }
    if (!formData.caseWorkerEmail.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.caseWorkerEmail)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!formData.caseWorkerMobile) {
      setError('Mobile number is required');
      return false;
    }
    if (!/^\d{10}$/.test(formData.caseWorkerMobile)) {
      setError('Please enter a valid mobile number (10 digits)');
      return false;
    }
    if (!formData.caseworkerDob) {
      setError('Date of birth is required');
      return false;
    }
    if (!formData.caseWorkerSSN.trim()) {
      setError('SSN is required');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch('http://localhost:5001/api/caseworkers/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          caseWorkerMobile: parseInt(formData.caseWorkerMobile)
        })
      });

      const result = await response.text();
      
      if (!response.ok) {
        throw new Error(result || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('Caseworker created:', result);
      
      // Reset form after successful submission
      setFormData({
        caseWorkerName: '',
        caseWorkerEmail: '',
        caseWorkerMobile: '',
        caseWorkerGender: 'Male',
        caseworkerDob: '',
        caseWorkerSSN: ''
      });
      
      alert('Caseworker created successfully!');
    } catch (error) {
      console.error('Error creating caseworker:', error);
      setError(error.message || 'Error creating caseworker. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  return (
    <div className="bg-white rounded shadow-sm p-4">
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
        rel="stylesheet"
      />
      
      <h2 className="mb-4">Create Account</h2>
      
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      
      <div>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Full Name*</label>
            <input
              type="text"
              className="form-control"
              value={formData.caseWorkerName}
              onChange={(e) => handleInputChange('caseWorkerName', e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Email ID*</label>
            <input
              type="email"
              className="form-control"
              value={formData.caseWorkerEmail}
              onChange={(e) => handleInputChange('caseWorkerEmail', e.target.value)}
              placeholder="Johndoe@gmail.com"
              required
            />
          </div>
        </div>
        
        <div className="row mt-3">
          <div className="col-md-6 mb-3">
            <label className="form-label">Mobile Number*</label>
            <input
              type="tel"
              className="form-control"
              value={formData.caseWorkerMobile}
              onChange={(e) => handleInputChange('caseWorkerMobile', e.target.value.replace(/\D/g, ''))}
              placeholder="1234567890"
              required
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Gender*</label>
            <div className="mt-2">
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={formData.caseWorkerGender === 'Male'}
                  onChange={(e) => handleInputChange('caseWorkerGender', e.target.value)}
                />
                <label className="form-check-label">Male</label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={formData.caseWorkerGender === 'Female'}
                  onChange={(e) => handleInputChange('caseWorkerGender', e.target.value)}
                />
                <label className="form-check-label">Female</label>
              </div>
            </div>
          </div>
        </div>
        
        <div className="row mt-3">
          <div className="col-md-6 mb-3">
            <label className="form-label">Date of Birth*</label>
            <input
              type="date"
              className="form-control"
              value={formData.caseworkerDob}
              onChange={(e) => handleInputChange('caseworkerDob', e.target.value)}
              placeholder="yyyy-mm-dd"
              required
              max={new Date().toISOString().split('T')[0]} // Prevent future dates
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">SSN*</label>
            <input
              type="text"
              className="form-control"
              value={formData.caseWorkerSSN}
              onChange={(e) => handleInputChange('caseWorkerSSN', e.target.value)}
              placeholder="123456789"
              required
            />
          </div>
        </div>
        
        <button 
          onClick={handleSubmit} 
          className="btn btn-primary px-4 mt-4"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Creating...
            </>
          ) : 'Submit'}
        </button>
      </div>
    </div>
  );
};

export default CreateAccount;