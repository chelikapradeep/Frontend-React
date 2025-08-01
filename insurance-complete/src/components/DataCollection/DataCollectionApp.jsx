import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './DataCollection.css';
import {
  CreateCase,
  PlanSelection,
  IncomeDetails,
  EducationDetails,
  KidsDetails,
  SummaryScreen
} from './components';

const DataCollectionApp = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [applicationId, setApplicationId] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [planData, setPlanData] = useState({});
  const [incomeData, setIncomeData] = useState({});
  const [educationData, setEducationData] = useState({});
  const [kidsData, setKidsData] = useState([]);
  const [citizenData, setCitizenData] = useState({});
  
  // Track completion status for each step
  const [completedSteps, setCompletedSteps] = useState({
    createCase: false,
    planSelection: false,
    incomeDetails: false,
    educationDetails: false,
    kidsDetails: false
  });

  // Handle after valid applicationId, get case number from backend
  const handleCreateCase = async (appId) => {
    try {
      const res = await fetch(`http://localhost:5054/api/case/${appId}`, { method: 'POST' });
      if (res.ok) {
        const num = await res.json();
        setApplicationId(appId);
        setCaseNumber(num);
        setStep(1);
        setCompletedSteps(prev => ({ ...prev, createCase: true }));
      }
    } catch (e) {}
  };

  const handlePlanSelection = (payload) => {
    setPlanData(payload);
    setStep(2);
    setCompletedSteps(prev => ({ ...prev, planSelection: true }));
  };

  const handleIncome = (income) => {
    setIncomeData(income);
    setCompletedSteps(prev => ({ ...prev, incomeDetails: true }));
  };

  const handleEducation = (edu) => {
    setEducationData(edu);
    setCompletedSteps(prev => ({ ...prev, educationDetails: true }));
  };

  const handleKids = (kids) => {
    setKidsData(kids);
    setCompletedSteps(prev => ({ ...prev, kidsDetails: true }));
  };

  // Handle final submission and navigation to eligibility
  const handleFinalSubmission = () => {
    // Navigate to eligibility determination instead of API call
    navigate('/eligibility', { 
      state: { 
        caseNumber,
        applicationId,
        allData: {
          planData,
          incomeData,
          educationData,
          kidsData
        }
      }
    });
  };

  // Step config
  const steps = [
    { name: 'Create Case', isAccessible: true },
    { name: 'Plan Selection', isAccessible: step >= 1 },
    { name: 'Income Details', isAccessible: step >= 2 },
    { name: 'Education Details', isAccessible: step >= 2 },
    { name: 'Kids Details', isAccessible: step >= 2 },
    { name: 'Summary Screen', isAccessible: step >= 2 }
  ];

  return (
    <div className="data-collection-container">
      <div className="data-collection-content">
        {/* <h2 className="main-title">Data Collection</h2> */}
        <CreateCase
          onSuccess={handleCreateCase}
          isAccessible={steps[0].isAccessible}
          isCompleted={completedSteps.createCase}
        />
        <PlanSelection
          applicationId={applicationId}
          caseNumber={caseNumber}
          onSuccess={handlePlanSelection}
          isAccessible={steps[1].isAccessible}
          isCompleted={completedSteps.planSelection}
        />
        <IncomeDetails
          caseNumber={caseNumber}
          onSuccess={handleIncome}
          isAccessible={steps[2].isAccessible}
          isCompleted={completedSteps.incomeDetails}
        />
        <EducationDetails
          caseNumber={caseNumber}
          onSuccess={handleEducation}
          isAccessible={steps[3].isAccessible}
          isCompleted={completedSteps.educationDetails}
        />
        <KidsDetails
          caseNumber={caseNumber}
          onSuccess={handleKids}
          isAccessible={steps[4].isAccessible}
          isCompleted={completedSteps.kidsDetails}
        />
        <SummaryScreen
          caseNumber={caseNumber}
          allData={{
            planData,
            incomeData,
            educationData,
            kidsData,
          }}
          isAccessible={steps[5].isAccessible}
          onFinalSubmit={handleFinalSubmission}
        />
      </div>
    </div>
  );
};

export default DataCollectionApp;