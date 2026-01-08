import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Settings from './pages/Settings';
import ComponentDetail from './pages/ComponentDetail';
import Scan from './pages/Scan';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/components/:id" element={<ComponentDetail />} />
          <Route path="/scan" element={<Scan />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
