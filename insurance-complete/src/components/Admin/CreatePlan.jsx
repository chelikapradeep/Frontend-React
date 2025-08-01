import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './AdminStyles.css';

const CreatePlan = () => {
  const [formData, setFormData] = useState({
    planName: '',
    planStartDate: '',
    planEndDate: '',
    categoryId: ''
  });
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch plan categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/plans/categories');
      if (response.ok) {
        const data = await response.json();
        // Convert the object to array for dropdown
        const categoryArray = Object.entries(data).map(([id, name]) => ({
          id: parseInt(id),
          name
        }));
        setCategories(categoryArray);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const payload = {
        planName: formData.planName,
        planStartDate: formData.planStartDate,
        planEndDate: formData.planEndDate,
        planIsActive: 'Y', // Default to active
        categoryId: parseInt(formData.categoryId)
      };

      const response = await fetch('http://localhost:5001/api/plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.text();
        setMessage('Plan created successfully!');
        // Reset form
        setFormData({
          planName: '',
          planStartDate: '',
          planEndDate: '',
          categoryId: ''
        });
      } else {
        setMessage('Error creating plan. Please try again.');
      }
    } catch (error) {
      console.error('Error creating plan:', error);
      setMessage('Error creating plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid" style={{ width: '80vw' }}>
      <div className="row">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom">
              <h4 className="mb-0 text-dark">Create Plan</h4>
            </div>
            <div className="card-body bg-light pt-5 pb-5">
              <div className="row justify-content-center">
                <div className="col-lg-16">
                  <div className="bg-white p-4 rounded shadow-sm">
                    {message && (
                      <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'} alert-dismissible fade show`} role="alert">
                        {message}
                        <button type="button" className="btn-close" onClick={() => setMessage('')}></button>
                      </div>
                    )}
                    
                    <form onSubmit={handleSubmit}>
                      <div className="row mb-4">
                        <div className="col-md-6">
                          <label htmlFor="planName" className="form-label text-muted">
                            Plan Name
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            id="planName"
                            name="planName"
                            value={formData.planName}
                            onChange={handleInputChange}
                            placeholder="Enter plan name"
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="planStartDate" className="form-label text-muted">
                            Plan Start Date
                          </label>
                          <input
                            type="date"
                            className="form-control"
                            id="planStartDate"
                            name="planStartDate"
                            value={formData.planStartDate}
                            onChange={handleInputChange}
                            placeholder="yyyy-mm-dd"
                            required
                          />
                        </div>
                      </div>

                      <div className="row mb-4">
                        <div className="col-md-6">
                          <label htmlFor="planEndDate" className="form-label text-muted">
                            Plan End Date
                          </label>
                          <input
                            type="date"
                            className="form-control"
                            id="planEndDate"
                            name="planEndDate"
                            value={formData.planEndDate}
                            onChange={handleInputChange}
                            placeholder="yyyy-mm-dd"
                          />
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="categoryId" className="form-label text-muted">
                            Plan Category
                          </label>
                          <select
                            className="form-select"
                            style={{height : '60px', border: '2px solid #e9ecef', borderRadius: '8px'}}
                            id="categoryId"
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleInputChange}
                            required
                          >
                            <option value="">-Plan Category-</option>
                            {categories.map(category => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-12">
                          <button
                            type="submit"
                            className="btn btn-primary px-4 py-2"
                            disabled={loading}
                            style={{ backgroundColor: '#6c5ce7', borderColor: '#6c5ce7' }}
                          >
                            {loading ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Submitting...
                              </>
                            ) : (
                              'Submit'
                            )}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePlan;