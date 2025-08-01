import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { PencilSquare, Trash, Check, X, InfoCircle, ExclamationTriangle } from 'react-bootstrap-icons';
import './AdminStyles.css';

const PLAN_STATUS = {
  ACTIVE: 'YES',
  INACTIVE: 'NO'
};

const ViewPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [message, setMessage] = useState('');
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [planToDelete, setPlanToDelete] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchPlans();
    fetchCategories();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setMessage('');
      
      const response = await fetch('http://localhost:5001/api/plans');
      if (!response.ok) {
        throw new Error(`Failed to fetch plans: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Handle both array and object responses
      const plansArray = Array.isArray(data) 
        ? data 
        : await fetchDetailedPlans(Object.keys(data));
      
      setPlans(plansArray);
      setMessage(plansArray.length === 0 ? 'No plans found' : '');
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/plans/categories');
      if (response.ok) {
        const data = await response.json();
        // Convert object to array format for dropdown
        const categoriesArray = Object.entries(data).map(([id, name]) => ({
          id: parseInt(id),
          name: name
        }));
        setCategories(categoriesArray);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleUpdate = (plan) => {
    setEditingPlan({
      planId: plan.planId,
      planName: plan.planName || '',
      planStartDate: plan.planStartDate ? plan.planStartDate.split('T')[0] : '',
      planEndDate: plan.planEndDate ? plan.planEndDate.split('T')[0] : '',
      planIsActive: plan.planIsActive || 'YES',
      categoryId: getCategoryIdByName(plan.categoryName) || ''
    });
    setShowUpdateModal(true);
  };

  const getCategoryIdByName = (categoryName) => {
    const category = categories.find(cat => cat.name === categoryName);
    return category ? category.id : null;
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5001/api/plans/${editingPlan.planId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planName: editingPlan.planName,
          planStartDate: editingPlan.planStartDate,
          planEndDate: editingPlan.planEndDate || null,
          planIsActive: editingPlan.planIsActive,
          categoryId: parseInt(editingPlan.categoryId)
        }),
      });

      if (response.ok) {
        await fetchPlans(); // Refresh the list
        setShowUpdateModal(false);
        setEditingPlan(null);
        setMessage('Plan updated successfully');
        setTimeout(() => setMessage(''), 3000);
      } else {
        const errorText = await response.text();
        setMessage(errorText || 'Failed to update plan');
      }
    } catch (error) {
      setMessage('Network error. Please try again.');
    }
  };

  const fetchDetailedPlans = async (planIds) => {
    const detailedPlans = await Promise.all(
      planIds.map(async id => {
        try {
          const response = await fetch(`http://localhost:5001/api/plans/${id}`);
          return response.ok ? await response.json() : null;
        } catch (error) {
          console.error(`Error fetching plan ${id}:`, error);
          return null;
        }
      })
    );
    return detailedPlans.filter(plan => plan !== null);
  };

  const handleDeleteClick = (plan) => {
    setPlanToDelete(plan);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!planToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:5001/api/plans/${planToDelete.planId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error(`Delete failed: ${response.status}`);
      }
      
      setMessage('Plan deleted successfully');
      fetchPlans();
      setShowDeleteModal(false);
      setPlanToDelete(null);
    } catch (error) {
      handleApiError(error);
      setShowDeleteModal(false);
      setPlanToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setPlanToDelete(null);
  };

  const handleStatusChange = async (planId, currentStatus) => {
    const newStatus = currentStatus === PLAN_STATUS.ACTIVE 
      ? PLAN_STATUS.INACTIVE 
      : PLAN_STATUS.ACTIVE;
    
    try {
      const response = await fetch(
        `http://localhost:5001/api/plans/${planId}/status?active=${newStatus}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Status update failed: ${response.status}`);
      }
      
      setMessage('Plan status updated successfully');
      fetchPlans();
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleApiError = (error) => {
    console.error('API Error:', error);
    setMessage(error.message || 'An error occurred');
  };

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' 
        ? 'desc' 
        : 'asc'
    });
  };

  const getSortIcon = (columnName) => {
    if (sortConfig.key !== columnName) return '↕';
    return sortConfig.direction === 'asc' ? '▲' : '▼';
  };

  // Calculate end date as start date + 6 months (only when end date is null)
  const getEndDate = (startDateString, providedEndDate) => {
    // If end date is provided, use it
    if (providedEndDate) {
      return { date: new Date(providedEndDate), isCalculated: false };
    }
    
    // If no end date provided but start date exists, calculate it
    if (startDateString) {
      const startDate = new Date(startDateString);
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 6);
      return { date: endDate, isCalculated: true };
    }
    
    // No dates available
    return { date: null, isCalculated: false };
  };

  // Filter, sort and paginate plans
  const filteredPlans = plans.filter(plan => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (plan.planName || '').toLowerCase().includes(searchLower) ||
      (plan.categoryName || '').toLowerCase().includes(searchLower)
    );
  });

  const sortedPlans = [...filteredPlans].sort((a, b) => {
    if (!sortConfig.key) return 0;
    
    // Special handling for end date sorting (calculated or provided)
    if (sortConfig.key === 'endDate') {
      const aEndDate = getEndDate(a.planStartDate, a.planEndDate);
      const bEndDate = getEndDate(b.planStartDate, b.planEndDate);
      if (!aEndDate.date && !bEndDate.date) return 0;
      if (!aEndDate.date) return 1;
      if (!bEndDate.date) return -1;
      return sortConfig.direction === 'asc' 
        ? aEndDate.date - bEndDate.date 
        : bEndDate.date - aEndDate.date;
    }
    
    const aValue = a[sortConfig.key] || '';
    const bValue = b[sortConfig.key] || '';
    return sortConfig.direction === 'asc' 
      ? aValue.localeCompare(bValue) 
      : bValue.localeCompare(aValue);
  });

  // Pagination
  const totalEntries = sortedPlans.length;
  const totalPages = Math.ceil(totalEntries / entriesPerPage);
  const currentPlans = sortedPlans.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage
  );

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).replace(/\//g, '-');
  };

  if (loading) {
    return (
      <div className="container-fluid d-flex justify-content-center align-items-center" style={{ minHeight: '400px', minWidth: '1200px' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <div className="mt-2 text-muted">Loading plans...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid" style={{ minWidth: '1200px' }}>
      <div className="row">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom">
              <h4 className="mb-0 text-dark">View Plans</h4>
            </div>
            <div className="card-body bg-light">
              {message && (
                <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'} alert-dismissible fade show`}>
                  {message}
                  <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
                </div>
              )}

              <div className="bg-white p-4 rounded shadow-sm">
                <div className="row mb-3">
                  <div className="col-md-6 d-flex align-items-center">
                    <span className="me-2">Show</span>
                    <select 
                      className="form-select form-select-sm" 
                      style={{ width: 'auto' }}
                      value={entriesPerPage}
                      onChange={(e) => {
                        setEntriesPerPage(parseInt(e.target.value));
                        setCurrentPage(1);
                      }}
                    >
                      {[10, 25, 50, 100].map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                    <span className="ms-2">entries</span>
                  </div>
                  <div className="col-md-6">
                    <div className="d-flex justify-content-end">
                      <div className="d-flex align-items-center">
                        <label className="me-2">Search:</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          style={{ width: '200px' }}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search plans..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        {['planId', 'planName', 'planStartDate'].map((field) => (
                          <th 
                            key={field}
                            scope="col" 
                            className="cursor-pointer user-select-none"
                            onClick={() => handleSort(field)}
                          >
                            {field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            {' '}{getSortIcon(field)}
                          </th>
                        ))}
                        <th 
                          scope="col" 
                          className="cursor-pointer user-select-none"
                          onClick={() => handleSort('endDate')}
                        >
                          Plan End Date
                          {' '}{getSortIcon('endDate')}
                        </th>
                        {['categoryName'].map((field) => (
                          <th 
                            key={field}
                            scope="col" 
                            className="cursor-pointer user-select-none"
                            onClick={() => handleSort(field)}
                          >
                            {field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            {' '}{getSortIcon(field)}
                          </th>
                        ))}
                        <th scope="col">Edit</th>
                        <th scope="col">Delete</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentPlans.length > 0 ? (
                        currentPlans.map((plan) => (
                          <tr key={plan.planId}>
                            <td>{plan.planId || 'N/A'}</td>
                            <td>{plan.planName || 'N/A'}</td>
                            <td>{formatDate(plan.planStartDate)}</td>
                            <td>
                              {(() => {
                                const endDateInfo = getEndDate(plan.planStartDate, plan.planEndDate);
                                if (!endDateInfo.date) return 'N/A';
                                
                                return (
                                  <span>
                                    <span>
                                      {formatDate(endDateInfo.date)}
                                    </span>
                                    {endDateInfo.isCalculated}
                                  </span>
                                );
                              })()}
                            </td>
                            <td>{plan.categoryName || 'N/A'}</td>
                            <td>
                              <button 
                                className="btn btn-primary btn-sm" 
                                title="Edit Plan"
                                onClick={() => handleUpdate(plan)}
                              >
                                <PencilSquare />
                              </button>
                            </td>
                            <td>
                              <button 
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteClick(plan)}
                                title="Delete Plan"
                              >
                                <Trash />
                              </button>
                            </td>
                            <td>
                              <button 
                                className={`btn btn-sm ${plan.planIsActive === PLAN_STATUS.ACTIVE ? 'btn-success' : 'btn-danger'}`}
                                onClick={() => handleStatusChange(plan.planId, plan.planIsActive)}
                                title={plan.planIsActive === PLAN_STATUS.ACTIVE ? 'Deactivate Plan' : 'Activate Plan'}
                              >
                                {plan.planIsActive === PLAN_STATUS.ACTIVE ? <Check /> : <X />}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="8" className="text-center py-4">
                            <div className="text-muted">
                              <InfoCircle className="me-2" />
                              {plans.length === 0 ? 'No plans found. Try creating a plan first.' : 'No matching plans found.'}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="row mt-3">
                  <div className="col-md-6">
                    <div className="text-muted">
                      Showing {Math.min((currentPage - 1) * entriesPerPage + 1, totalEntries)} to {Math.min(currentPage * entriesPerPage, totalEntries)} of {totalEntries} entries
                    </div>
                  </div>
                  <div className="col-md-6">
                    <nav aria-label="Page navigation">
                      <ul className="pagination pagination-sm justify-content-end mb-0">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                          <button 
                            className="page-link"
                            onClick={() => setCurrentPage(currentPage - 1)}
                            disabled={currentPage === 1}
                          >
                            Previous
                          </button>
                        </li>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                          <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                            <button 
                              className="page-link"
                              onClick={() => setCurrentPage(page)}
                            >
                              {page}
                            </button>
                          </li>
                        ))}
                        
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                          <button 
                            className="page-link"
                            onClick={() => setCurrentPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                          >
                            Next
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0">
                <div className="d-flex align-items-center">
                  <div className="bg-danger bg-gradient rounded-circle p-2 me-3">
                    <ExclamationTriangle className="text-white" size={24} />
                  </div>
                  <h5 className="modal-title mb-0">Confirm Delete</h5>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleDeleteCancel}
                ></button>
              </div>
              <div className="modal-body pt-2">
                <p className="mb-2">
                  Are you sure you want to delete the plan <strong>"{planToDelete?.planName}"</strong>?
                </p>
                <p className="text-muted small mb-0">
                  This action cannot be undone. All data associated with this plan will be permanently removed.
                </p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDeleteCancel}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger d-flex"
                  onClick={handleDeleteConfirm}
                >
                    Delete Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Modal */}
      {showUpdateModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Update Plan</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowUpdateModal(false);
                    setEditingPlan(null);
                  }}
                ></button>
              </div>
              <form onSubmit={handleUpdateSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Plan Name <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        className="form-control"
                        value={editingPlan?.planName || ''}
                        onChange={(e) => setEditingPlan({...editingPlan, planName: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Category <span className="text-danger">*</span></label>
                      <select
                        className="form-select"
                        value={editingPlan?.categoryId || ''}
                        onChange={(e) => setEditingPlan({...editingPlan, categoryId: e.target.value})}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Start Date <span className="text-danger">*</span></label>
                      <input
                        type="date"
                        className="form-control"
                        value={editingPlan?.planStartDate || ''}
                        onChange={(e) => setEditingPlan({...editingPlan, planStartDate: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">End Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={editingPlan?.planEndDate || ''}
                        onChange={(e) => setEditingPlan({...editingPlan, planEndDate: e.target.value})}
                      />
                      <small className="form-text text-muted">
                        Leave empty to auto-calculate as Start Date + 6 months
                      </small>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Status <span className="text-danger">*</span></label>
                      <select
                        className="form-select"
                        value={editingPlan?.planIsActive || ''}
                        onChange={(e) => setEditingPlan({...editingPlan, planIsActive: e.target.value})}
                        required
                      >
                        <option value="YES">Active</option>
                        <option value="NO">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowUpdateModal(false);
                      setEditingPlan(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Update Plan
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewPlans;