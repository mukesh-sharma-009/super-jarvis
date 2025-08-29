import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

function Home() {
  const [textInput, setTextInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTextSubmit = async (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const userMessage = { role: 'user', content: textInput };
    setMessages([...messages, userMessage]);
    setTextInput('');

    const res = await axios.post('http://localhost:8000/process', { text: textInput });
    const aiMessage = {
      role: 'ai',
      content: res.data.text_response,
      audio: res.data.audio_response,
    };
    setMessages((prev) => [...prev, aiMessage]);
  };

  const startRecording = async () => {
    setIsRecording(true);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    const chunks = [];
    mediaRecorderRef.current.ondataavailable = (e) => chunks.push(e.data);
    mediaRecorderRef.current.onstop = async () => {
      const blob = new Blob(chunks, { type: 'audio/wav' });
      const formData = new FormData();
      formData.append('audio', blob, 'recording.wav');
      const res = await axios.post('http://localhost:8000/process', formData);
      const userMessage = { role: 'user', content: res.data.text_response };
      const aiMessage = {
        role: 'ai',
        content: res.data.text_response,
        audio: res.data.audio_response,
      };
      setMessages((prev) => [...prev, userMessage, aiMessage]);
      setIsRecording(false);
    };
    mediaRecorderRef.current.start();
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow p-4 overflow-y-auto">
        <AnimatePresence>
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`my-2 p-3 rounded-lg max-w-2xl mx-auto ${
                msg.role === 'user' ? 'bg-chatgptUser text-black' : 'bg-chatgptAI'
              }`}
            >
              <p className="text-base">{msg.content}</p>
              {msg.audio && (
                <audio controls src={msg.audio} className="mt-2" />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleTextSubmit} className="p-4 flex gap-2 max-w-2xl mx-auto w-full">
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Ask Super-JARVIS anything..."
          className="flex-grow p-2 rounded-lg bg-gray-700 text-white text-base focus:outline-none"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          className="p-2 bg-blue-500 rounded-lg"
        >
          Send
        </motion.button>
        <motion.button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          whileHover={{ scale: 1.05 }}
          className={`p-2 rounded-lg ${
            isRecording ? 'bg-red-500' : 'bg-green-500'
          }`}
        >
          {isRecording ? 'Stop' : 'Record'}
        </motion.button>
      </form>
    </div>
  );
}

export default Home;