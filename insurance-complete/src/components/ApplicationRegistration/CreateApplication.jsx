import React, { useState } from 'react';
import './CreateApplication.css';
import 'bootstrap/dist/css/bootstrap.min.css';

// Base URL for the API - keeping original localhost endpoints
const API_BASE_URL = 'http://localhost:5053';

// Normalize gender string from API for dropdown
const mapGender = (gender) => {
  if (!gender) return '';
  const g = gender.trim().toLowerCase();
  if (g === 'male' || g === 'm') return 'Male';
  if (g === 'female' || g === 'f') return 'Female';
  if (g === 'other' || g === 'o') return 'Other';
  return '';
};

// Convert dropdown gender string for API ("MALE", "FEMALE", "OTHER")
const toApiGender = (gender) => {
  if (!gender) return '';
  if (gender === 'Male') return 'MALE';
  if (gender === 'Female') return 'FEMALE';
  if (gender === 'Other') return 'OTHER';
  return '';
};

function CreateApplication() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    gender: '',
    dob: '',
    ssn: '',
    state: '',
  });

  const [errors, setErrors] = useState({});
  const [isNjResident, setIsNjResident] = useState(null);
  const [ssnVerifyLoading, setSsnVerifyLoading] = useState(false);
  const [ssnVerifyError, setSsnVerifyError] = useState('');
  const [submitResult, setSubmitResult] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  // Fetch citizen details from /api/ar/citizens and find by SSN
  const fetchCitizenDetails = async (ssn) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/ar/citizens`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch citizen details');
      }
      
      const citizens = await response.json();
      
      // Find citizen with matching SSN
      const citizen = citizens.find(c => c.citizenSsn === ssn);
      
      if (citizen) {
        // Populate form with citizen details
        setFormData(prev => ({
          ...prev,
          ssn: citizen.citizenSsn,
          fullName: citizen.citizenName || '',
          email: citizen.citizenEmail || '',
          mobile: citizen.citizenMobile || '',
          gender: mapGender(citizen.citizenGender),
          dob: citizen.citizenDateOfBirth || '',
          state: citizen.citizenState || '',
        }));
      } else {
        // Citizen found in verification but not in citizens list
        // Keep form enabled but don't populate
        setFormData(prev => ({
          ...prev,
          ssn: ssn,
          fullName: "",
          email: "",
          mobile: "",
          gender: "",
          dob: "",
          state: ""
        }));
      }
    } catch (error) {
      console.error('Error fetching citizen details:', error);
      // Still allow form filling even if citizen details fetch fails
      setFormData(prev => ({
        ...prev,
        ssn: ssn,
        fullName: "",
        email: "",
        mobile: "",
        gender: "",
        dob: "",
        state: ""
      }));
    }
  };

  // Verify SSN using the correct API endpoint
  const verifySsn = async (ssn) => {
    setSsnVerifyLoading(true);
    setSsnVerifyError('');
    setIsNjResident(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/ar/verify/${ssn}`);
      
      if (response.ok) {
        // 200 OK - SSN belongs to New Jersey resident
        const result = await response.text();
        setIsNjResident(true);
        // If verified as NJ resident, fetch citizen details
        await fetchCitizenDetails(ssn);
      } else if (response.status === 400) {
        // 400 Bad Request - SSN does not belong to New Jersey resident
        setIsNjResident(false);
        // Clear form if not NJ resident
        setFormData(prev => ({
          ...prev,
          ssn: ssn,
          fullName: "",
          email: "",
          mobile: "",
          gender: "",
          dob: "",
          state: ""
        }));
      } else {
        // Other error status codes
        throw new Error('SSN verification failed');
      }
    } catch (err) {
      setSsnVerifyError('SSN verification failed. Please try again.');
      setIsNjResident(null);
    }
    setSsnVerifyLoading(false);
  };

  // Handle input changes, resetting non-ssn fields if ssn !== 9 digits
  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: '' }));

    if (name === 'ssn') {
      setFormData((prev) => ({ ...prev, ssn: value }));

      if (value.length !== 9) {
        setFormData(prev => ({
          ...prev,
          ssn: value,
          fullName: "",
          email: "",
          mobile: "",
          gender: "",
          dob: "",
          state: ""
        }));
        setIsNjResident(null);
        setSsnVerifyError('');
      } else if (/^\d{9}$/.test(value)) {
        verifySsn(value);
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Validation for submit
  const validate = () => {
    let newErrors = {};
    if (!/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'Mobile number must be exactly 10 digits.';
    }
    if (!/^\d{9}$/.test(formData.ssn)) {
      newErrors.ssn = 'SSN must be exactly 9 digits.';
    }
    const dobDate = new Date(formData.dob);
    const minDate = new Date('1900-01-01');
    const maxDate = new Date(today);
    if (
      !formData.dob ||
      isNaN(dobDate) ||
      dobDate < minDate ||
      dobDate >= maxDate
    ) {
      newErrors.dob = 'Date of Birth must be between 1900 and today, and a valid past date.';
    }
    if (!formData.fullName) newErrors.fullName = "Full name is required.";
    if (!formData.email) newErrors.email = "Email is required.";
    if (!formData.gender) newErrors.gender = "Gender is required.";
    if (!formData.state) newErrors.state = "State is required.";
    
    // Additional validation: only allow submission if SSN is verified as NJ resident
    if (isNjResident !== true) {
      newErrors.ssn = "SSN must be verified as a New Jersey resident.";
    }
    
    return newErrors;
  };

  // On submit: POST to /api/ar/citizen
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitResult(null);
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitLoading(true);

    const payload = {
      citizenName: formData.fullName,
      citizenState: formData.state,
      citizenEmail: formData.email,
      citizenMobile: formData.mobile,
      citizenGender: toApiGender(formData.gender),
      citizenDateOfBirth: formData.dob,
      citizenSsn: formData.ssn
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/ar/citizen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Citizen creation failed.');
      const result = await response.text(); // API returns plain string
      setSubmitResult({ success: true, message: result });
      
      // Reset form on successful submission
      setFormData({
        fullName: '',
        email: '',
        mobile: '',
        gender: '',
        dob: '',
        ssn: '',
        state: '',
      });
      setIsNjResident(null);
      setErrors({});
    } catch (error) {
      setSubmitResult({ success: false, message: error.message || "Creation failed." });
    }
    setSubmitLoading(false);
  };

  return (
    <div className="container mt-5 mx-5 create-application">
      <div className="desktop-form">
        <h2 className="mb-4">Create Application</h2>
        <form onSubmit={handleSubmit}>
          <div className="row">

            {/* SSN FIELD */}
            <div className="col-md-4 mb-3">
              <label htmlFor="ssn" className="form-label">SSN</label>
              <input
                type="text"
                className="form-control"
                id="ssn"
                name="ssn"
                value={formData.ssn}
                onChange={handleChange}
                required
                maxLength="9"
                placeholder="Enter 9-digit SSN"
              />
              {(formData.ssn.length > 0 && formData.ssn.length !== 9) && (
                <div className="text-danger mt-2">SSN must be exactly 9 digits.</div>
              )}
              {errors.ssn && formData.ssn.length === 9 && (
                <div className="text-danger mt-2">{errors.ssn}</div>
              )}
              {ssnVerifyLoading && (
                <div className="text-primary mt-2">
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Verifying SSN and fetching details...
                </div>
              )}
              {ssnVerifyError && (
                <div className="text-danger mt-2">{ssnVerifyError}</div>
              )}
              {isNjResident === true && (
                <div className="text-success mt-2">
                  <i className="fas fa-check-circle me-2"></i>
                  SSN verified - New Jersey resident
                </div>
              )}
              {isNjResident === false && (
                <div className="text-danger mt-2">
                  <i className="fas fa-times-circle me-2"></i>
                  SSN verification failed - Not a New Jersey resident
                </div>
              )}
            </div>

            {/* Full Name */}
            <div className="col-md-4 mb-3">
              <label htmlFor="fullName" className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                disabled={isNjResident !== true}
              />
              {errors.fullName && <div className="text-danger">{errors.fullName}</div>}
            </div>

            {/* Email */}
            <div className="col-md-4 mb-3">
              <label htmlFor="email" className="form-label">Email ID</label>
              <input
                type="email"
                className="form-control"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isNjResident !== true}
              />
              {errors.email && <div className="text-danger">{errors.email}</div>}
            </div>

            {/* Mobile */}
            <div className="col-md-4 mb-3">
              <label htmlFor="mobile" className="form-label">Mobile Number</label>
              <input
                type="tel"
                className="form-control"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                required
                maxLength="10"
                placeholder="Enter 10-digit mobile number"
                disabled={isNjResident !== true}
              />
              {errors.mobile && <div className="text-danger">{errors.mobile}</div>}
            </div>

            {/* Gender */}
            <div className="col-md-4 mb-3">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                disabled={isNjResident !== true}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <div className="text-danger">{errors.gender}</div>}
            </div>

            {/* DOB */}
            <div className="col-md-4 mb-3">
              <label htmlFor="dob" className="form-label">Date of Birth</label>
              <input
                type="date"
                className="form-control"
                id="dob"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                required
                min="1900-01-01"
                max={today}
                disabled={isNjResident !== true}
              />
              {errors.dob && <div className="text-danger">{errors.dob}</div>}
            </div>

            {/* State */}
            <div className="col-md-4 mb-3">
              <label htmlFor="state" className="form-label">State</label>
              <input
                type="text"
                className="form-control"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
                disabled={isNjResident !== true}
                placeholder="Enter your state"
              />
              {errors.state && <div className="text-danger">{errors.state}</div>}
            </div>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary mt-3" 
            disabled={submitLoading || isNjResident !== true}
          >
            {submitLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Submitting...
              </>
            ) : (
              "Submit Application"
            )}
          </button>
          
          {isNjResident !== true && (
            <div className="text-muted mt-3">
              <small>Please verify SSN as a New Jersey resident to enable form submission.</small>
            </div>
          )}
        </form>
        
        {submitResult && (
          <div className={`alert alert-${submitResult.success ? "success" : "danger"} mt-3`} role="alert">
            <strong>{submitResult.success ? "Success!" : "Error!"}</strong>
            <div>{submitResult.message}</div>
          </div>
        )}
      </div>
      
      <div className="mobile-warning text-center">
        <p>This form is available on desktop only.</p>
      </div>
    </div>
  );
}

export default CreateApplication;