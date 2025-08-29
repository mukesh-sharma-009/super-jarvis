import React from 'react';
import { motion } from 'framer-motion';

function Share() {
  const shareUrl = 'https://yourusername.github.io/super-jarvis';
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 max-w-2xl mx-auto"
    >
      <h2 className="text-xl font-bold">Share</h2>
      <p className="text-base">
        Share Super-JARVIS with friends!
        <br />
        <a href={`https://twitter.com/intent/tweet?text=Check out Super-JARVIS! ${shareUrl}`} className="text-blue-400">
          Share on Twitter
        </a>
      </p>
    </motion.div>
  );
}

export default Share;