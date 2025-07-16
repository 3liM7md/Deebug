import React, { createContext, useState, useEffect } from 'react';
import { apiClient } from '../../services/api';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [chatbox, setChatbox] = useState('');
  const [chatboxStatus, setChatboxStatus] = useState('');
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [isOpen, setIsOpen] = useState(false);  // dropdown state
  const [selectedModel, setSelectedModel] = useState('google/gemini-2.0-flash-001');
  const [availableModels, setAvailableModels] = useState([]);

  // Load chat history and selected model on mount
  useEffect(() => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) setChatHistory(JSON.parse(saved));
    
    const savedModel = localStorage.getItem('selectedModel');
    if (savedModel) setSelectedModel(savedModel);
    
    // Fetch available models
    fetchAvailableModels();
  }, []);

  // Save chat history on update
  useEffect(() => {
    if (chatHistory.length > 0)
      localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Save selected model on update
  useEffect(() => {
    localStorage.setItem('selectedModel', selectedModel);
  }, [selectedModel]);

  // Fetch available models from backend
  const fetchAvailableModels = async () => {
    try {
      const response = await apiClient.get('/api/models');
      setAvailableModels(response.data);
    } catch (error) {
      console.error('Error fetching models:', error);
    }
  };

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
      const formattedHistory = chatHistory.map(entry => ({
        role: entry.role,
        content: entry.content
      }));

      // Add code runtime variable to chatbot context 
      const runTime = localStorage.getItem('runTime');
      if (runTime) {
        console.log('runtime is ' + runTime + 'ms');
        formattedHistory.push({
          role: "user",
          content: `Code runtime: ${runTime} ms`
        });
      }

      // Add current user message
      setChatHistory(prev => [...prev, { role: "user", content: userMessage }]);
      formattedHistory.push({
        role: "user",
        content: userMessage
      });

      // Send the query to backend with selected model
      const response = await apiClient.post('/api/chat', {
        message: userMessage,
        chat_history: formattedHistory,
        selected_model: selectedModel
      });
      
      const processedQuery = response.data.response;

      setChatHistory(prev => [...prev, { role: "assistant", content: processedQuery }]);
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
      isOpen, setIsOpen,
      selectedModel, setSelectedModel,
      availableModels
    }}>
      {children}
    </ChatContext.Provider>
  );
};