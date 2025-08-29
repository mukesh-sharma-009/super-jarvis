import React, { useState } from 'react';
import { motion } from 'framer-motion';

function Feedback() {
  const [feedback, setFeedback] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Feedback submitted: ' + feedback); // Replace with backend endpoint
    setFeedback('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 max-w-2xl mx-auto"
    >
      <h2 className="text-xl font-bold">Feedback</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Share your feedback..."
          className="w-full p-2 rounded-lg bg-gray-700 text-white text-base"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          className="p-2 bg-blue-500 rounded-lg mt-2"
        >
          Submit
        </motion.button>
      </form>
    </motion.div>
  );
}

export default Feedback;