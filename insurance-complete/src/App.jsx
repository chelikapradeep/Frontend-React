import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import Layout from './components/common/Layout/Layout';
import AppRouter from './routes/AppRouter';
import 'bootstrap/dist/css/bootstrap.min.css';

const App = () => (
  <Router>
    <Layout>
      <AppRouter />
    </Layout>
  </Router>
);

export default App;
