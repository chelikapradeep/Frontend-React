import React from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const Correspondence = () => {
  const navigate = useNavigate();

  const proceedToBenefitIssuance = () => {
    navigate('/benefits');
  };

  return (
    <div className="correspondence-container">
      <div className="correspondence-content">
        <div className="container-fluid">
          <div className="row justify-content-center">
            <div className="col-lg-8 col-md-10">
              
              {/* Header */}
              <div className="text-center mb-5">
                <h2 className="display-5 fw-bold text-primary mb-3">Correspondence Management</h2>
                <p className="lead text-muted">Automated Notice Distribution System</p>
              </div>

              {/* Main Content Card */}
              <div className="card shadow-lg border-0 mb-4">
                <div className="card-header bg-primary text-white py-3">
                  <h4 className="mb-0 text-center">
                    <i className="fas fa-envelope me-2"></i>
                    Notice Distribution Schedule
                  </h4>
                </div>
                
                <div className="card-body p-5">
                  <div className="row">
                    
                    <div className="col-md-15">
                      <div className="mb-4">
                        <h5 className="text-dark fw-semibold mb-3">Automated Notice Distribution</h5>
                        <p className="text-muted fs-6 lh-lg">
                          All eligibility determination notices and correspondence will be automatically 
                          sent to citizens during non-business hours to ensure minimal disruption to 
                          their daily activities and work schedules.
                        </p>
                      </div>

                      <div className="row">
                        <div className="col-md-6 mb-4">
                          <div className="bg-light rounded p-4 h-100">
                            <h6 className="text-primary fw-semibold mb-3">
                              <i className="fas fa-moon me-2"></i>
                              Evening Distribution
                            </h6>
                            <p className="mb-2"><strong>Time:</strong> 6:00 PM - 11:59 PM</p>
                            <p className="mb-0 small text-muted">
                              Primary notification window for email and SMS alerts
                            </p>
                          </div>
                        </div>
                        
                        <div className="col-md-6 mb-4">
                          <div className="bg-light rounded p-4 h-100">
                            <h6 className="text-primary fw-semibold mb-3">
                              <i className="fas fa-sun me-2"></i>
                              Morning Distribution
                            </h6>
                            <p className="mb-2"><strong>Time:</strong> 6:00 AM - 9:00 AM</p>
                            <p className="mb-0 small text-muted">
                              Secondary notification window for urgent communications
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="alert alert-info d-flex align-items-center mt-4" role="alert">
                        <i className="fas fa-info-circle me-2"></i>
                        <div>
                          <strong>Note:</strong> All notices are sent automatically based on eligibility 
                          determination results. Citizens will receive notifications via their preferred 
                          communication method (email, SMS, or postal mail).
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information Card */}
              <div className="card border-0 shadow-sm mb-5">
                <div className="card-body p-4">
                  <h5 className="card-title text-dark mb-3">
                    <i className="fas fa-paper-plane me-2 text-primary"></i>
                    Communication Channels
                  </h5>
                  <div className="row">
                    <div className="col-md-4 text-center mb-3">
                      <div className="text-success mb-2">
                        <i className="fas fa-envelope fa-2x"></i>
                      </div>
                      <h6 className="fw-semibold">Email Notifications</h6>
                      <p className="small text-muted mb-0">Instant delivery with read receipts</p>
                    </div>
                    <div className="col-md-4 text-center mb-3">
                      <div className="text-warning mb-2">
                        <i className="fas fa-sms fa-2x"></i>
                      </div>
                      <h6 className="fw-semibold">SMS Alerts</h6>
                      <p className="small text-muted mb-0">Quick updates and reminders</p>
                    </div>
                    <div className="col-md-4 text-center mb-3">
                      <div className="text-info mb-2">
                        <i className="fas fa-mail-bulk fa-2x"></i>
                      </div>
                      <h6 className="fw-semibold">Postal Mail</h6>
                      <p className="small text-muted mb-0">Official documents and forms</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="text-center">
                <button
                  className="btn btn-success btn-lg px-5 py-3 fw-semibold"
                  onClick={proceedToBenefitIssuance}
                >
                  <i className="fas fa-arrow-right me-2"></i>
                  Proceed to Benefit Issuance
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Correspondence;