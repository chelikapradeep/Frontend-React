import React, { useState, useEffect } from 'react';

const ViewAccounts = () => {
  const [caseworkers, setCaseworkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedCaseworker, setSelectedCaseworker] = useState(null);
  const [editFormData, setEditFormData] = useState({
    caseWorkerName: '',
    caseWorkerEmail: '',
    caseWorkerMobile: '',
    caseWorkerGender: '',
    caseworkerDob: '',
    caseWorkerSSN: ''
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(null); // Added for success messages

  // API base URL
  const API_BASE_URL = 'http://localhost:5001/api';

  // Fetch caseworkers from API
  useEffect(() => {
    const fetchCaseworkers = async () => {
      try {
        setLoading(true);
        setErrors({});
        
        const response = await fetch(`${API_BASE_URL}/caseworkers/all`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch caseworkers: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        
        // Transform data to match component expectations
        const caseworkersWithStatus = data.map(caseworker => ({
          ...caseworker,
          id: caseworker.caseWorkerId, // Map caseWorkerId to id for consistency
          status: caseworker.status || 'ACTIVE', // Default status if not provided
          // Format mobile number properly
          caseWorkerMobile: caseworker.caseWorkerMobile?.toString() || '',
          // Format date properly
          caseworkerDob: caseworker.caseworkerDob ? caseworker.caseworkerDob.split('T')[0] : ''
        }));
        
        setCaseworkers(caseworkersWithStatus);
      } catch (error) {
        console.error('Error fetching caseworkers:', error);
        setErrors({ fetch: error.message });
      } finally {
        setLoading(false);
      }
    };

    fetchCaseworkers();
  }, []);

  // Validation helper
  const validateFormData = (formData) => {
    const newErrors = {};
    
    if (!formData.caseWorkerName?.trim()) {
      newErrors.caseWorkerName = 'Name is required';
    }
    
    if (!formData.caseWorkerEmail?.trim()) {
      newErrors.caseWorkerEmail = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.caseWorkerEmail)) {
      newErrors.caseWorkerEmail = 'Email format is invalid';
    }
    
    if (!formData.caseWorkerMobile?.trim()) {
      newErrors.caseWorkerMobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.caseWorkerMobile.replace(/\D/g, ''))) {
      newErrors.caseWorkerMobile = 'Mobile number must be 10 digits';
    }
    
    if (!formData.caseWorkerGender) {
      newErrors.caseWorkerGender = 'Gender is required';
    }
    
    if (!formData.caseworkerDob) {
      newErrors.caseworkerDob = 'Date of birth is required';
    }
    
    if (!formData.caseWorkerSSN?.trim()) {
      newErrors.caseWorkerSSN = 'SSN is required';
    }
    
    return newErrors;
  };

  const handleEdit = (caseworker) => {
    setSelectedCaseworker(caseworker);
    setEditFormData({
      caseWorkerName: caseworker.caseWorkerName || '',
      caseWorkerEmail: caseworker.caseWorkerEmail || '',
      caseWorkerMobile: caseworker.caseWorkerMobile?.toString() || '',
      caseWorkerGender: caseworker.caseWorkerGender || '',
      caseworkerDob: caseworker.caseworkerDob || '',
      caseWorkerSSN: caseworker.caseWorkerSSN || ''
    });
    setErrors({});
    setShowEditModal(true);
  };

  const handleEditSubmit = async () => {
    // Validate form data
    const validationErrors = validateFormData(editFormData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setErrors({});
      
      // Prepare request body according to API schema
      const requestBody = {
        caseWorkerId: selectedCaseworker.id, // Include the ID for update
        caseWorkerName: editFormData.caseWorkerName.trim(),
        caseWorkerEmail: editFormData.caseWorkerEmail.trim(),
        caseWorkerMobile: parseInt(editFormData.caseWorkerMobile.replace(/\D/g, ''), 10),
        caseWorkerGender: editFormData.caseWorkerGender,
        caseworkerDob: editFormData.caseworkerDob,
        caseWorkerSSN: editFormData.caseWorkerSSN.trim()
      };

      const response = await fetch(`${API_BASE_URL}/caseworkers/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || `Update failed with status ${response.status}`);
      }

      const updatedCaseworker = await response.json();
      
      // Update the caseworkers list
      setCaseworkers(caseworkers.map(cw => 
        cw.id === selectedCaseworker.id 
          ? { 
              ...updatedCaseworker, 
              id: updatedCaseworker.caseWorkerId,
              caseWorkerMobile: updatedCaseworker.caseWorkerMobile?.toString() || '',
              caseworkerDob: updatedCaseworker.caseworkerDob ? updatedCaseworker.caseworkerDob.split('T')[0] : ''
            }
          : cw
      ));
      
      setShowEditModal(false);
      setSuccessMessage('Caseworker updated successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Error updating caseworker:', error);
      setErrors({ submit: error.message });
    }
  };

  const handleDelete = (caseworker) => {
    setSelectedCaseworker(caseworker);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setErrors({});
      
      const response = await fetch(
        `${API_BASE_URL}/caseworkers/${selectedCaseworker.id}`,
        { 
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || `Delete failed with status ${response.status}`);
      }

      // Remove from local state
      setCaseworkers(caseworkers.filter(cw => cw.id !== selectedCaseworker.id));
      setShowDeleteModal(false);
      setSuccessMessage('Caseworker deleted successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Error deleting caseworker:', error);
      setErrors({ delete: `Error deleting caseworker: ${error.message}` });
    }
  };

  const handleStatusChange = (caseworker) => {
    setSelectedCaseworker(caseworker);
    setShowStatusModal(true);
  };

  const confirmStatusChange = async () => {
    const newStatus = selectedCaseworker.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    
    try {
      setErrors({});
      
      const response = await fetch(
        `${API_BASE_URL}/caseworkers/${selectedCaseworker.id}/status?status=${newStatus}`,
        { 
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || `Status change failed with status ${response.status}`);
      }

      // Update local state
      setCaseworkers(caseworkers.map(cw => 
        cw.id === selectedCaseworker.id 
          ? { ...cw, status: newStatus }
          : cw
      ));
      
      setShowStatusModal(false);
      setSuccessMessage(`Status changed to ${newStatus} successfully!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Error changing status:', error);
      setErrors({ status: `Error changing status: ${error.message}` });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatPhone = (phone) => {
    if (!phone) return 'N/A';
    const phoneStr = phone.toString();
    if (phoneStr.length === 10) {
      return `(${phoneStr.slice(0, 3)}) ${phoneStr.slice(3, 6)}-${phoneStr.slice(6)}`;
    }
    return phoneStr;
  };

  return (
    <div className="bg-white rounded shadow-sm p-4">
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
        rel="stylesheet"
      />
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css" 
        rel="stylesheet"
      />
      
      <h2 className="mb-4">View Accounts</h2>
      
      {/* Success Message */}
      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <i className="bi bi-check-circle"></i> {successMessage}
          <button type="button" className="btn-close" onClick={() => setSuccessMessage(null)}></button>
        </div>
      )}
      
      {/* Error Display */}
      {errors.fetch && (
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle"></i> {errors.fetch}
        </div>
      )}
      
      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading caseworkers...</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Gender</th>
                <th>DOB</th>
                <th>SSN</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {caseworkers.length > 0 ? (
                caseworkers.map((caseworker) => (
                  <tr key={caseworker.id}>
                    <td>{caseworker.id}</td>
                    <td>{caseworker.caseWorkerName || 'N/A'}</td>
                    <td>{caseworker.caseWorkerEmail || 'N/A'}</td>
                    <td>{formatPhone(caseworker.caseWorkerMobile)}</td>
                    <td>{caseworker.caseWorkerGender || 'N/A'}</td>
                    <td>{formatDate(caseworker.caseworkerDob)}</td>
                    <td>{caseworker.caseWorkerSSN ? '***-**-' + caseworker.caseWorkerSSN.slice(-4) : 'N/A'}</td>
                    <td>
                      <span className={`badge ${caseworker.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'}`}>
                        {caseworker.status}
                      </span>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          className="btn btn-primary"
                          onClick={() => handleEdit(caseworker)}
                          title="Edit Caseworker"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(caseworker)}
                          title="Delete Caseworker"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                        <button
                          className="btn btn-warning"
                          onClick={() => handleStatusChange(caseworker)}
                          title="Change Status"
                        >
                          <i className="bi bi-toggle-on"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-4 text-muted">
                    <i className="bi bi-inbox display-1 d-block mb-3"></i>
                    No caseworkers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Caseworker</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                {errors.submit && (
                  <div className="alert alert-danger">
                    <i className="bi bi-exclamation-triangle"></i> {errors.submit}
                  </div>
                )}
                
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Full Name*</label>
                    <input
                      type="text"
                      className={`form-control ${errors.caseWorkerName ? 'is-invalid' : ''}`}
                      value={editFormData.caseWorkerName}
                      onChange={(e) => setEditFormData({...editFormData, caseWorkerName: e.target.value})}
                      required
                    />
                    {errors.caseWorkerName && (
                      <div className="invalid-feedback">{errors.caseWorkerName}</div>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Email*</label>
                    <input
                      type="email"
                      className={`form-control ${errors.caseWorkerEmail ? 'is-invalid' : ''}`}
                      value={editFormData.caseWorkerEmail}
                      onChange={(e) => setEditFormData({...editFormData, caseWorkerEmail: e.target.value})}
                      required
                    />
                    {errors.caseWorkerEmail && (
                      <div className="invalid-feedback">{errors.caseWorkerEmail}</div>
                    )}
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Mobile Number*</label>
                    <input
                      type="tel"
                      className={`form-control ${errors.caseWorkerMobile ? 'is-invalid' : ''}`}
                      value={editFormData.caseWorkerMobile}
                      onChange={(e) => setEditFormData({...editFormData, caseWorkerMobile: e.target.value})}
                      placeholder="1234567890"
                      required
                    />
                    {errors.caseWorkerMobile && (
                      <div className="invalid-feedback">{errors.caseWorkerMobile}</div>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Gender*</label>
                    <select
                      className={`form-select ${errors.caseWorkerGender ? 'is-invalid' : ''}`}
                      value={editFormData.caseWorkerGender}
                      onChange={(e) => setEditFormData({...editFormData, caseWorkerGender: e.target.value})}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {errors.caseWorkerGender && (
                      <div className="invalid-feedback">{errors.caseWorkerGender}</div>
                    )}
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Date of Birth*</label>
                    <input
                      type="date"
                      className={`form-control ${errors.caseworkerDob ? 'is-invalid' : ''}`}
                      value={editFormData.caseworkerDob}
                      onChange={(e) => setEditFormData({...editFormData, caseworkerDob: e.target.value})}
                      required
                    />
                    {errors.caseworkerDob && (
                      <div className="invalid-feedback">{errors.caseworkerDob}</div>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label">SSN*</label>
                    <input
                      type="text"
                      className={`form-control ${errors.caseWorkerSSN ? 'is-invalid' : ''}`}
                      value={editFormData.caseWorkerSSN}
                      onChange={(e) => setEditFormData({...editFormData, caseWorkerSSN: e.target.value})}
                      placeholder="123-45-6789"
                      required
                    />
                    {errors.caseWorkerSSN && (
                      <div className="invalid-feedback">{errors.caseWorkerSSN}</div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowEditModal(false)}
                >
                  <i className="bi bi-x-circle"></i> Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleEditSubmit}
                >
                  <i className="bi bi-check-circle"></i> Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">
                  <i className="bi bi-exclamation-triangle"></i> Confirm Delete
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowDeleteModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete <strong>{selectedCaseworker?.caseWorkerName}</strong>?</p>
                <div className="alert alert-warning">
                  <i className="bi bi-exclamation-triangle"></i>
                  <strong> Warning:</strong> This action cannot be undone.
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteModal(false)}
                >
                  <i className="bi bi-x-circle"></i> Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={confirmDelete}
                >
                  <i className="bi bi-trash"></i> Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Change Confirmation Modal */}
      {showStatusModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-warning text-dark">
                <h5 className="modal-title">
                  <i className="bi bi-toggle-on"></i> Confirm Status Change
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowStatusModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>
                  Are you sure you want to change status of <strong>{selectedCaseworker?.caseWorkerName}</strong> from {' '}
                  <span className={`badge ${selectedCaseworker?.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'}`}>
                    {selectedCaseworker?.status}
                  </span> to {' '}
                  <span className={`badge ${selectedCaseworker?.status === 'ACTIVE' ? 'bg-secondary' : 'bg-success'}`}>
                    {selectedCaseworker?.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'}
                  </span>?
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowStatusModal(false)}
                >
                  <i className="bi bi-x-circle"></i> Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-warning"
                  onClick={confirmStatusChange}
                >
                  <i className="bi bi-check-circle"></i> Confirm Change
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewAccounts;