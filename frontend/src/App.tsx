import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { motion } from 'framer-motion';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import MapPageNew from './pages/MapPageNew';
import AboutPage from './pages/AboutPage';
import MethodologyPage from './pages/MethodologyPage';
import APIPage from './pages/APIPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
        <main className="flex-1">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/map-new" element={<MapPageNew />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/methodology" element={<MethodologyPage />} />
              <Route path="/api" element={<APIPage />} />
            </Routes>
          </motion.div>
        </main>      <Footer />
    </div>
  );
}

export default App;
