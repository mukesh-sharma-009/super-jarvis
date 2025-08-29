import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHome, FaQuestionCircle, FaShareAlt, FaInfoCircle, FaComment } from 'react-icons/fa';
import Home from './components/Home';
import Help from './components/Help';
import Share from './components/Share';
import Information from './components/Information';
import Feedback from './components/Feedback';
import './App.css';

function App() {
  const [currentTab, setCurrentTab] = useState('home');
  const [time, setTime] = useState(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const renderTab = () => {
    switch (currentTab) {
      case 'home':
        return <Home />;
      case 'help':
        return <Help />;
      case 'share':
        return <Share />;
      case 'information':
        return <Information />;
      case 'feedback':
        return <Feedback />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="min-h-screen bg-chatgptDark text-white flex flex-col">
      <header className="p-4 bg-gradient-to-r from-blue-500 to-accent">
        <h1 className="text-2xl font-bold">Super-JARVIS</h1>
        <p className="text-sm">Time: {time} (IST)</p>
      </header>
      <nav className="flex justify-center gap-4 p-4">
        {[
          { id: 'home', icon: <FaHome />, label: 'Home' },
          { id: 'help', icon: <FaQuestionCircle />, label: 'Help' },
          { id: 'share', icon: <FaShareAlt />, label: 'Share' },
          { id: 'information', icon: <FaInfoCircle />, label: 'Information' },
          { id: 'feedback', icon: <FaComment />, label: 'Feedback' },
        ].map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 p-2 rounded-lg ${
              currentTab === tab.id ? 'bg-accent' : 'bg-gray-700'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </motion.button>
        ))}
      </nav>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex-grow p-4"
      >
        {renderTab()}
      </motion.div>
    </div>
  );
}

export default App;