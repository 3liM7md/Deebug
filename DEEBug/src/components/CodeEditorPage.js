import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Editor } from "@monaco-editor/react";
import Header from "./Header";
import Footer from "./Footer";
import DataPreparation from "./DataPreparation";
import ModelDefinition from "./ModelDefinition";
import TrainingConfig from "./TrainingConfig";
import Evaulation from "./Evaluation";
import Visualization from "./Visualization";
import NavBar from "./NavBar";
import Swal from 'sweetalert2'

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
  let [currentIndex, setCurrentIndex] = useState(sections.indexOf(section));

  useEffect(() => {
    const savedCodebases = JSON.parse(localStorage.getItem("codebases")) || [];
    const currentCodebase = savedCodebases.find(cb => cb.id === codebaseId) || {};
    setContent(currentCodebase[section] || "");
  }, [section, codebaseId]);

  const saveContent = () => {
    let savedCodebases = JSON.parse(localStorage.getItem("codebases")) || [];
    let codebaseIndex = savedCodebases.findIndex(cb => cb.id === codebaseId);

    if (codebaseIndex === -1) {
      savedCodebases.push({ id: codebaseId });
      codebaseIndex = savedCodebases.length - 1;
    }

    savedCodebases[codebaseIndex][section] = content;
    localStorage.setItem("codebases", JSON.stringify(savedCodebases));
  };

  const handlePrev = () => {
    saveContent();
    if (currentIndex > 0) {
      navigate(`/codebase/edit/${codebaseId}/${sections[currentIndex - 1]}`);
      setCurrentIndex(prevIndex => prevIndex - 1);
    }
  };

  const handleNext = () => {
    saveContent();
    if (currentIndex < sections.length - 1) {
      navigate(`/codebase/edit/${codebaseId}/${sections[currentIndex + 1]}`);
      setCurrentIndex(prevIndex => prevIndex + 1);
    } else {
      setCurrentIndex(prevIndex => prevIndex + 1);
      setTimeout(() => {
        Swal.fire({
          title: "Completed!",
          text: "Codebase saved successfully!",
          icon: "success",
          confirmButtonText: "OK"
        })
        .then(() => {
          setCurrentIndex(sections.length); // Ensure it's set to the last step
          navigate("/projects");
        });
        navigate("/projects");
      }, 300);
    }
  };

  return (
    <div>
      <Header />
      <div className="container mx-auto p-6">
        <NavBar currentStep={currentIndex}></NavBar>
        {
          currentIndex === 0 && <DataPreparation></DataPreparation>
        }
        {
          currentIndex === 1 && <ModelDefinition></ModelDefinition>         
        }
        {
          currentIndex === 2 && <TrainingConfig></TrainingConfig>
        }
        {
          currentIndex === 3 && <Evaulation></Evaulation>
        }
        {
          currentIndex === 4 && <Visualization></Visualization>
        }

        <Editor
          height="400px"
          defaultLanguage="python"
          theme="vs-dark"
          value={content}
          onChange={(value) => setContent(value)}
          options={{
            fontSize: 14,
            readOnly: false,
            automaticLayout: true,
          }}
        />

        <div className="flex justify-between w-11/12 mx-auto mt-6">
          {/* Previous Button */}
          <button
            className={`px-4 py-2 rounded-lg font-semibold transition-all 
          ${section === "data-preparation"
                ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                : "bg-purple-500 text-white hover:bg-red-600"
              }`}
            onClick={handlePrev}
            disabled={section === "data-preparation"}
          >
            Previous
          </button>

          {/* Next Button */}
          <button
            className="px-4 py-2 rounded-lg font-semibold bg-purple-500 text-white hover:bg-green-600 transition-all"
            onClick={handleNext}
          >
            {section === "visualization" ? "Finish" : "Next"}
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CodeEditorPage;