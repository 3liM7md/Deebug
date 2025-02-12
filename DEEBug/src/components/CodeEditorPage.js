import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Editor } from "@monaco-editor/react";
import Header from "./Header";
import Footer from "./Footer";
import DataPreparation from "./DataPreparation";
import ModelDefinition from "./ModelDefinition";
import TrainingConfig from "./TrainingConfig";
import Evaluation from "./Evaluation";
import Visualization from "./Visualization";
import NavBar from "./NavBar";
import Swal from "sweetalert2";

const sections = [
  "data-preparation",
  "model-definition",
  "training-configuration",
  "evaluation",
  "visualization",
];

const CodeEditorPage = () => {
  const { codebaseId, section } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [currentIndex, setCurrentIndex] = useState(sections.indexOf(section));

  useEffect(() => {
    const savedCodebases = JSON.parse(localStorage.getItem("codebases")) || [];
    const currentCodebase = savedCodebases.find((cb) => cb.id === codebaseId) || {};
    setContent(currentCodebase[section] || "");
  }, [section, codebaseId]);

  const saveContent = () => {
    let savedCodebases = JSON.parse(localStorage.getItem("codebases")) || [];
    let codebaseIndex = savedCodebases.findIndex((cb) => cb.id === codebaseId);

    if (codebaseIndex === -1) {
      savedCodebases.push({ id: codebaseId });
      codebaseIndex = savedCodebases.length - 1;
    }

    savedCodebases[codebaseIndex][section] = content;
    localStorage.setItem("codebases", JSON.stringify(savedCodebases));
  };

  const handlePrev = () => {
    // saveContent();
    if (currentIndex > 0) {
      navigate(`/codebase/edit/${codebaseId}/${sections[currentIndex - 1]}`);
      setCurrentIndex((prevIndex) => prevIndex - 1);
    }
  };

  const handleNext = () => {
    // saveContent();
    if (currentIndex < sections.length - 1) {
      navigate(`/codebase/edit/${codebaseId}/${sections[currentIndex + 1]}`);
      setCurrentIndex((prevIndex) => prevIndex + 1);
    } else {
      Swal.fire({
        title: "Completed!",
        text: "Codebase saved successfully!",
        icon: "success",
        confirmButtonText: "OK",
      }).then(() => {
        navigate("/projects");
      });
    }
  };

  return (
    <div>
      <Header />
      <div className="container mx-auto p-6">
        <NavBar currentStep={currentIndex} />

        {currentIndex === 0 && <DataPreparation />}
        {currentIndex === 1 && <ModelDefinition />}
        {currentIndex === 2 && <TrainingConfig />}
        {currentIndex === 3 && <Evaluation />}
        {currentIndex === 4 && <Visualization />}

        <div className="flex justify-between mt-4">
          {currentIndex > 0 && (
            <button
              className="bg-gray-500 text-white px-4 py-2 rounded-lg"
              onClick={handlePrev}
            >
              Previous
            </button>
          )}
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded-lg"
            onClick={handleNext}
          >
            {section === "visualization" ? "Finish" : "Next"}
          </button>
        </div>
      </div>
      <Footer />
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded-lg mt-4"
        onClick={handleNext}
      >
        {section === "visualization" ? "Finish" : "Next"}
      </button>
      </div>
    </div>
  );
}};

export default CodeEditorPage;
