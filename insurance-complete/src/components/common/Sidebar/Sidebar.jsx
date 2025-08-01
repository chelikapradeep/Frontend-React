import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronDown, BarChart3, FileText, Users, Database, CheckCircle, Mail, Gift, FileBarChart, Settings } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const [expandedSection, setExpandedSection] = useState(null);
  const navigate = useNavigate();

  const menuItems = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: BarChart3,
      hasSubmenu: false,
      route: '/dashboard'
    },
    {
      id: 'application',
      title: 'Application Registration',
      icon: FileText,
      hasSubmenu: true,
      subItems: [
        { name: 'Create Application', route: '/application/create' },
        { name: 'View Applications', route: '/application/view' }
      ]
    },
    {
      id: 'data',
      title: 'Data Collection',
      icon: Database,
      hasSubmenu: true,
      subItems: [
        { name: 'Create Case', route: '/data/create-case' },
        { name: 'Plan Selection', route: '/data/plan-selection' },
        { name: 'Income Details', route: '/data/income-details' },
        { name: 'Education Details', route: '/data/education-details' },
        { name: 'Kids Details', route: '/data/kids-details' },
        { name: 'Summary Screen', route: '/data/summary' }
      ]
    },
    {
      id: 'eligibility',
      title: 'Eligibility Determination',
      icon: CheckCircle,
      hasSubmenu: false,
      route: '/eligibility'
    },
    {
      id: 'correspondence',
      title: 'Correspondence',
      icon: Mail,
      hasSubmenu: false,
      route: '/correspondence'
    },
    {
      id: 'benefits',
      title: 'Benefit Issuance',
      icon: Gift,
      hasSubmenu: false,
      route: '/benefits'
    },
    {
      id: 'reports',
      title: 'Reports',
      icon: FileBarChart,
      hasSubmenu: false,
      route: '/reports'
    },
    {
      id: 'admin',
      title: 'Admin',
      icon: Settings,
      hasSubmenu: true,
      subItems: [
        { name: 'Create Account', route: '/admin/create-account' },
        { name: 'View Accounts', route: '/admin/view-accounts' },
        { name: 'Create Plan', route: '/admin/create-plan' },
        { name: 'View Plans', route: '/admin/view-plans' }
      ]
    }
  ];

  const handleMenuClick = (itemId) => {
    const item = menuItems.find(item => item.id === itemId);
    if (item.hasSubmenu) {
      setExpandedSection(expandedSection === itemId ? null : itemId);
    } else if (item.route) {
      navigate(item.route);
    }
  };

  const handleSubItemClick = (route) => {
    navigate(route);
  };

  return (
    <div className="sidebar-container">
      <div className="sidebar-header p-3 border-bottom">
        <h4 className="mb-0 mt-2 text-dark fw-bold text-center" id='sidebar-text'>Admin Panel</h4>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <div key={item.id} className="sidebar-item">
            <div
              onClick={() => handleMenuClick(item.id)}
              className={`sidebar-link d-flex align-items-center justify-content-between p-3 text-decoration-none ${expandedSection === item.id ? 'sidebar-link-active' : ''
                }`}
              style={{ cursor: 'pointer' }}
            >
              <div className="d-flex align-items-center">
                <item.icon size={20} className="me-3" />
                <span className="sidebar-text">{item.title}</span>
              </div>
              {item.hasSubmenu && (
                <div className="sidebar-chevron">
                  {expandedSection === item.id ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </div>
              )}
            </div>

            {item.hasSubmenu && (
              <div className={`sidebar-submenu ${expandedSection === item.id ? 'show' : ''}`}>
                <div className="sidebar-submenu-content">
                  {item.subItems.map((subItem, index) => (
                    <div
                      key={index}
                      className="sidebar-subitem p-2 ps-5 text-decoration-none"
                      onClick={() => handleSubItemClick(subItem.route)}
                      style={{ cursor: 'pointer' }}
                    >
                      {subItem.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </nav>

    </div>
  );
};

export default Sidebar;