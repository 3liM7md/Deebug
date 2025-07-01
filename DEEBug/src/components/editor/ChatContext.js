import React, { createContext, useState, useEffect } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";

export const ChatContext = createContext();

const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export const ChatProvider = ({ children }) => {
  const [chatbox, setChatbox] = useState('');
  const [chatboxStatus, setChatboxStatus] = useState('');
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiChatboxResponse, setGeminiChatboxResponse] = useState('');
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

      setChatHistory(prev => [...prev, { role: "user", text: userMessage }]);

      const chat = model.startChat({
        history: chatHistory.map(entry => ({
          role: entry.role,
          parts: [{ text: entry.text }]
        }))
      });

      const geminiResponse = await chat.sendMessage(userMessage);
      const processedQuery = geminiResponse.response.text();

      setChatHistory(prev => [...prev, { role: "model", text: processedQuery }]);
      setChatboxStatus('Query processed successfully!');
      setChatbox('');
    } catch (error) {
      console.error("Gemini error:", error);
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