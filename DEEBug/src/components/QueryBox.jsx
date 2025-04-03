import React, { useState, useEffect } from "react";
import axios from "axios";

const QueryBox = () => {
  const [query, setQuery] = useState("");
  const [responses, setResponses] = useState([]);

  // Handle Query Submission
  const handleQuerySubmit = async () => {
    if (!query.trim()) return;

    const userMessage = { type: "user", text: query };

    // Simple rule-based chatbot response
    let botResponse = "I'm not sure about that. Try another query!";
    if (query.toLowerCase().includes("data preparation")) {
      botResponse = "Data Preparation involves loading, cleaning, and transforming data before model training.";
    } else if (query.toLowerCase().includes("model definition")) {
      botResponse = "Model Definition is where you define the neural network architecture.";
    } else if (query.toLowerCase().includes("training")) {
      botResponse = "Training involves adjusting model weights using optimization algorithms.";
    } else if (query.toLowerCase().includes("evaluation")) {
      botResponse = "Evaluation measures the model's performance using metrics like accuracy and loss.";
    } else if (query.toLowerCase().includes("visualization")) {
      botResponse = "Visualization helps analyze model performance using plots and graphs.";
    }

    const botMessage = { type: "bot", text: botResponse };

    setResponses((prev) => [...prev, userMessage, botMessage]);
    setQuery("");
  };

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-white shadow-lg rounded-lg p-4">
      <h3 className="font-semibold text-lg mb-2">Ask a Question</h3>
      <div className="h-40 overflow-y-auto border rounded p-2 mb-2 bg-gray-100">
        {responses.map((msg, index) => (
          <div
            key={index}
            className={`p-2 mb-1 rounded ${
              msg.type === "user" ? "bg-blue-500 text-white" : "bg-gray-200"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Type your question..."
        className="w-full p-2 border rounded"
      />
      <button
        onClick={handleQuerySubmit}
        className="mt-2 w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition"
      >
        Submit
      </button>
    </div>
  );
};

export default QueryBox;
