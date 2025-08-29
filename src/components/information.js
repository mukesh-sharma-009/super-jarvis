import React from 'react';
import { motion } from 'framer-motion';

function Information() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 max-w-2xl mx-auto"
    >
      <h2 className="text-xl font-bold">Information</h2>
      <p className="text-base">
        Super-JARVIS is a free, open-source AI assistant with a ChatGPT-like UI. Features:
        <ul className="list-disc pl-5">
          <li>Voice/text input</li>
          <li>Automatic search (Google, Wikipedia, DuckDuckGo-like)</li>
          <li>Offline Q&A with local LLM</li>
          <li>Weather, news, tasks</li>
        </ul>
        Built with React, Flask, and free tools.
      </p>
    </motion.div>
  );
}

export default Information;