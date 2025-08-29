import React from 'react';
import { motion } from 'framer-motion';

function Help() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 max-w-2xl mx-auto"
    >
      <h2 className="text-xl font-bold">Help</h2>
      <p className="text-base">
        Use Super-JARVIS by typing or speaking commands. Examples:
        <ul className="list-disc pl-5">
          <li>"What is a computer?" - General Q&A</li>
          <li>"Wikipedia Python" - Wikipedia search</li>
          <li>"Calculate 5 * 3" - Instant calculation</li>
          <li>"Weather in Paris" - Weather update</li>
          <li>"Add task Buy milk" - Add a task</li>
        </ul>
      </p>
    </motion.div>
  );
}

export default Help;