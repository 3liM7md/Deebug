import React, { createContext, useState, useEffect } from 'react';
import { apiClient } from '../../services/api';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [chatbox, setChatbox] = useState('');
  const [chatboxStatus, setChatboxStatus] = useState('');
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [isOpen, setIsOpen] = useState(false);  // dropdown state

  // Load chat history on mount
  useEffect(() => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) setChatHistory(JSON.parse(saved));
  }, []);

  // Save on update
  useEffect(() => {
    if (chatHistory.length > 0)
      localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  }, [chatHistory]);

  const resetChat = () => {
    setChatHistory([]);
    localStorage.removeItem('chatHistory');
  };

  const handleChatbox = async () => {
    if (!chatbox.trim()) {
      setChatboxStatus('Please provide your query.');
      return;
    }

    try {
      setGeminiLoading(true);
      const userMessage = chatbox.trim();

      // Convert to API format and add user message
      const apiFormatHistory = chatHistory.map(entry => ({
        role: entry.role,
        parts: [{ text: entry.text }]
      }));
      // Add code runtime variable to gemini chatbot context 
      const runTime = localStorage.getItem('runTime');
      if (runTime) {
        console.log('runtime is'+runTime +'ms');
        apiFormatHistory.push({
          role: "user",
          parts: [{ text: `Code runtime: ${runTime} ms` }]
        });
      }
      // Add current user message
      setChatHistory(prev => [...prev, { role: "user", text: userMessage }]);
      apiFormatHistory.push({
        role: "user",
        parts: [{ text: userMessage }]
      });

      // Send the query to backend instead of directly to Gemini
      const response = await apiClient.post('/api/chat', {
        message: userMessage,
        chat_history: apiFormatHistory
      });
      
      const processedQuery = response.data.response;

      setChatHistory(prev => [...prev, { role: "model", text: processedQuery }]);
      setChatboxStatus('Query processed successfully!');
      setChatbox('');
    } catch (error) {
      console.error("Error processing query:", error);
      setChatboxStatus('Error processing query.');
    } finally {
      setGeminiLoading(false);
      setTimeout(() => setChatboxStatus(''), 3000);
    }
  };

  return (
    <ChatContext.Provider value={{
      chatbox, setChatbox, chatboxStatus,
      chatHistory, handleChatbox,
      resetChat, geminiLoading,
      isOpen, setIsOpen
    }}>
      {children}
    </ChatContext.Provider>
  );
};