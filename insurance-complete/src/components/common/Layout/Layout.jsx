import React from 'react';
import Sidebar from '../Sidebar/Sidebar';
import Header from '../Header/Header';
import './Layout.css';

const Layout = ({ children }) => {
  return (
    <div className="layout-container">
      <Sidebar />
      <Header />
      <main className="main-content">
        <div className="container-fluid p-4">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;