import React, { useEffect, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    planCount: 0,
    approvedCitizens: 0,
    deniedCitizens: 0,
    familiesBenefited: 0,
    loading: true,
    error: null
  });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStats(prev => ({ ...prev, loading: true, error: null }));
        
        // Initialize default values
        let planCount = 0;
        let approvedCount = 0;
        let deniedCount = 0;
        let uniqueFamilies = 0;

        try {
          // Fetch plans data
          const plansResponse = await fetch('http://localhost:5001/api/plans');
          if (plansResponse.ok) {
            const plansData = await plansResponse.json();
            planCount = Object.keys(plansData).length;
          }
        } catch (error) {
          console.error('Failed to fetch plans:', error);
        }

        try {
          // Fetch eligibility data
          const benefitDetailsResponse = await fetch('http://localhost:5055/api/eligibility');
          if (benefitDetailsResponse.ok) {
            const benefitDetails = await benefitDetailsResponse.json();
            
            approvedCount = benefitDetails.filter(
              detail => detail.planStatus === 'APPROVED'
            ).length;
            
            deniedCount = benefitDetails.filter(
              detail => detail.planStatus === 'DENIED'
            ).length;

            uniqueFamilies = new Set(
              benefitDetails.map(detail => detail.holderSSN)
            ).size;
          }
        } catch (error) {
          console.error('Failed to fetch eligibility data:', error);
        }

        setStats({
          planCount,
          approvedCitizens: approvedCount,
          deniedCitizens: deniedCount,
          familiesBenefited: uniqueFamilies,
          loading: false,
          error: null
        });

      } catch (error) {
        console.error('Failed to fetch statistics:', error);
        setStats(prev => ({
          ...prev,
          loading: false,
          error: 'Some dashboard data failed to load'
        }));
      }
    };

    fetchStats();
  }, []);

  // Mobile/Tablet restriction screen
  if (isMobile) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-100 p-6">
        <div className="text-center max-w-md">
          <div className="mb-6">
            <svg 
              className="mx-auto h-16 w-16 text-gray-400" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5} 
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
              />
            </svg>
          </div>
          <h1 className="display-4 fw-bold text-dark mb-4">
            Desktop Required
          </h1>
          <p className="text-muted mb-4 lead">
            This dashboard is optimized for desktop viewing. Please access this application from a desktop or laptop computer with a screen width of at least 1024px for the best experience.
          </p>
          <div className="alert alert-info">
            <p className="mb-0">
              <small>Current screen width: {window.innerWidth}px<br/>
              Required: 1024px or larger</small>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (stats.loading) {
    return (
      <div className="h-full w-full p-6 bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  // Desktop dashboard view
  return (
    <div className="h-full w-full p-6 bg-gray-50 fade-in min-w-[1024px] rounded-3 dashboard-container">
      <div className="h-full flex flex-col">
        <div className="page-header mb-6 px-3 rounded-3">
          <h1 className="text-3xl font-bold text-dark page-title">Dashboard</h1>
          <p className="text-muted page-subtitle">Overview of system statistics</p>
          {stats.error && (
            <div className="alert alert-warning mt-2">
              <small>{stats.error} Showing available data only.</small>
            </div>
          )}
        </div>
        
        <div className="flex-1 flex flex-col gap-6">
          {/* Stats Cards Row */}
          <div className="grid grid-cols-4 gap-6">
            <div className="aspect-square">
              <div className="h-full bg-white rounded-lg shadow-md content-card hover:shadow-lg transition-shadow duration-200">
                <div className="h-full flex flex-col justify-center items-center text-center card-body p-4">
                  <h3 className="text-3xl font-bold text-primary mb-2">
                    {stats.planCount.toLocaleString()}
                  </h3>
                  <p className="text-muted mb-0">Plans Available</p>
                </div>
              </div>
            </div>
            
            <div className="aspect-square">
              <div className="h-full bg-white rounded-lg shadow-md content-card hover:shadow-lg transition-shadow duration-200">
                <div className="h-full flex flex-col justify-center items-center text-center card-body p-4">
                  <h3 className="text-3xl font-bold text-success mb-2">
                    {stats.approvedCitizens.toLocaleString()}
                  </h3>
                  <p className="text-muted mb-0">Citizens Approved</p>
                </div>
              </div>
            </div>
            
            <div className="aspect-square">
              <div className="h-full bg-white rounded-lg shadow-md content-card hover:shadow-lg transition-shadow duration-200">
                <div className="h-full flex flex-col justify-center items-center text-center card-body p-4">
                  <h3 className="text-3xl font-bold text-warning mb-2">
                    {stats.deniedCitizens.toLocaleString()}
                  </h3>
                  <p className="text-muted mb-0">Citizens Denied</p>
                </div>
              </div>
            </div>
            
            <div className="aspect-square">
              <div className="h-full bg-white rounded-lg shadow-md content-card hover:shadow-lg transition-shadow duration-200">
                <div className="h-full flex flex-col justify-center items-center text-center card-body p-4">
                  <h3 className="text-3xl font-bold text-info mb-2">
                    {stats.familiesBenefited.toLocaleString()}
                  </h3>
                  <p className="text-muted mb-0">Families Benefited</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;