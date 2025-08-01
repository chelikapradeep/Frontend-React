import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../components/Dashboard/Dashboard.jsx';

import CreateApplication from '../components/ApplicationRegistration/CreateApplication.jsx';
import ViewApplications from '../components/ApplicationRegistration/ViewApplications.jsx';

import CreateAccount from '../components/Admin/CreateAccount.jsx';
import ViewAccounts from '../components/Admin/ViewAccounts.jsx';
import CreatePlan from '../components/Admin/CreatePlan.jsx';
import ViewPlans from '../components/Admin/ViewPlans.jsx';

import EligibilityDetermination from '../components/EligibilityDetermination/EligibilityDetermination.jsx';
import Correspondence from '../components/Correspondence/Correspondence.jsx';
import Reports from '../components/Reports/Reports.jsx';
import BenefitIssuance from '../components/BenefitIssuance/BenefitIssuance.jsx';

// Data Collection stepper (all steps are inside this component)
import DataCollectionApp from '../components/DataCollection/DataCollectionApp.jsx';

const AppRouter = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/dashboard" />} />
    <Route path="/dashboard" element={<Dashboard />} />

    {/* Application Registration */}
    <Route path="/application/create" element={<CreateApplication />} />
    <Route path="/application/view" element={<ViewApplications />} />

    {/* Data Collection: Only one route needed for the new stepper/flow */}
    <Route path="/data" element={<DataCollectionApp />} />
    {/* Redirect all subroutes to main stepper page for consistency */}
    <Route path="/data/create-case" element={<Navigate to="/data" />} />
    <Route path="/data/plan-selection" element={<Navigate to="/data" />} />
    <Route path="/data/income-details" element={<Navigate to="/data" />} />
    <Route path="/data/education-details" element={<Navigate to="/data" />} />
    <Route path="/data/kids-details" element={<Navigate to="/data" />} />
    <Route path="/data/summary" element={<Navigate to="/data" />} />

    {/* Admin panel */}
    <Route path="/admin/create-account" element={<CreateAccount />} />
    <Route path="/admin/view-accounts" element={<ViewAccounts />} />
    <Route path="/admin/create-plan" element={<CreatePlan />} />
    <Route path="/admin/view-plans" element={<ViewPlans />} />

    {/* Eligibility */}
    <Route path="/eligibility" element={<EligibilityDetermination />} />

    {/* Correspondence */}
    <Route path="/correspondence" element={<Correspondence />} />

    {/* Benefits */}
    <Route path="/benefits" element={<BenefitIssuance />} />

    {/* Reports */}
    <Route path="/reports" element={<Reports />} />

    {/* 404 */}
    <Route path="*" element={<>The page you're looking for doesn't exist.</>} />
  </Routes>
);

export default AppRouter;
