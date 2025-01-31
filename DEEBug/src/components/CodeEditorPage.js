import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Editor } from "@monaco-editor/react";

const sections = [
  "data-preparation",
  "model-definition",
  "training-configuration",
  "evaluation",
  "visualization",
];

const CodeEditorPage = () => {
  const { section } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState("");

  useEffect(() => {
    // Load saved content if user revisits the section
    const savedCodebases = JSON.parse(localStorage.getItem("codebases")) || [];
    const currentCodebase = savedCodebases[savedCodebases.length - 1] || {};
    setContent(currentCodebase[section] || "");
  }, [section]);

  const handleNext = () => {
    // Retrieve existing codebases
    let savedCodebases = JSON.parse(localStorage.getItem("codebases")) || [];
    if (savedCodebases.length === 0 || Object.keys(savedCodebases[savedCodebases.length - 1]).length === sections.length) {
      // If there's no existing codebase in progress, start a new one
      savedCodebases.push({});
    }

    // Save the current section content
    savedCodebases[savedCodebases.length - 1][section] = content;
    localStorage.setItem("codebases", JSON.stringify(savedCodebases));

    const currentIndex = sections.indexOf(section);
    if (currentIndex < sections.length - 1) {
      navigate(`/codebase/new/${sections[currentIndex + 1]}`);
    } else {
      alert("Codebase saved successfully!");
      navigate("/projects"); // Redirect back to project list
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">
        {section.replace("-", " ").toUpperCase()}
      </h2>

      <Editor
        height="400px"
        defaultLanguage="python"
        theme="vs-dark"
        value={content}
        onChange={(value) => setContent(value)}
      />

      <button
        className="bg-blue-500 text-white px-4 py-2 rounded-lg mt-4"
        onClick={handleNext}
      >
        {section === "visualization" ? "Finish" : "Next"}
      </button>
    </div>
  );
};

export default CodeEditorPage;
