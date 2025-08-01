import React, { useState } from 'react';
import CreateAccount from './CreateAccount';
import ViewAccounts from './ViewAccounts';

const CaseWorkerManagement = () => {
  const [activeTab, setActiveTab] = useState('view');

  const tabs = [
    { id: 'view', label: 'View Accounts', icon: 'fas fa-users', component: ViewAccounts },
    { id: 'create', label: 'Create Account', icon: 'fas fa-user-plus', component: CreateAccount }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        {/* Sidebar */}
        <div className="col-md-3 col-lg-2">
          <div className="bg-dark min-vh-100">
            <div className="p-3">
              <h5 className="text-white mb-4">
                <i className="fas fa-cogs me-2"></i>
                Case Worker Admin
              </h5>
              <div className="nav nav-pills flex-column">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    className={`nav-link text-start mb-2 ${
                      activeTab === tab.id ? 'active' : 'text-light'
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <i className={`${tab.icon} me-2`}></i>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-md-9 col-lg-10">
          <div className="bg-light min-vh-100">
            {ActiveComponent && <ActiveComponent />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseWorkerManagement;