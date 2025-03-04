import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import DataPreparation from "./DataPreparation";
import ModelDefinition from "./ModelDefinition";
import TrainingConfig from "./TrainingConfig";
import Evaluation from "./Evaluation";
import Visualization from "./Visualization";
import Output from './Output'
import axios from 'axios';
import NavBar from "./NavBar";
import Swal from "sweetalert2";
import { Editor } from "@monaco-editor/react";

const sections = [
  "data-preparation",
  "model-definition",
  "training-configuration",
  "evaluation",
  "visualization",
  "output"
];

const CodeEditorPage = () => {
  const { codebaseId, section } = useParams();
  console.log('URL params:', { codebaseId, section });
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [isCodeRunning, setIsCodeRunning] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");
  const [currentIndex, setCurrentIndex] = useState(sections.indexOf(section));
  const [fullCode, setFullCode] = useState("");

  const run_code = async (code, sectionKey) => {

    try {
      const user_id = sessionStorage.getItem("userId");

      setIsCodeRunning((prev) => ({ ...prev, [sectionKey]: true }));
      setCodeOutput((prev) => ({ ...prev, [sectionKey]: "Loading..." }));

      const response = await axios.post('/api/run_code', { code, user_id } );

      setCodeOutput((prev) => ({
        ...prev,
        [sectionKey]: response.data.output || "No output received from server",
      }));
    } catch (error) {
      console.error("Error running code:", error);
      setCodeOutput((prev) => ({ ...prev, [sectionKey]: "Error running the code" }));
    } finally {
      setIsCodeRunning((prev) => ({ ...prev, [sectionKey]: false }));
    }
  };

  const saveContent = async () => {
    setFullCode((prevCode) => prevCode + `\n# Section: ${section}\n${content}`);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      navigate(`/codebase/edit/${codebaseId}/${sections[currentIndex - 1]}`);
      setCurrentIndex((prevIndex) => prevIndex - 1);
    }
  };

  const handleNext = async () => {

    await saveContent();
    navigate(`/codebase/edit/${codebaseId}/${sections[currentIndex + 1]}`);
    setCurrentIndex((prevIndex) => prevIndex + 1);
    
    if (currentIndex >= sections.length - 2) {
      // Wait for the last sention to be added. 
      setFullCode((prevCode) => {
        const updatedCode = prevCode + `\n# Section: ${section}\n${content}`;
        return updatedCode;
      });

      setTimeout(() => {
        run_code(fullCode + `\n# Section: ${section}\n${content}`, "original");
      }, 0);
    } 
  };



  return (
    <div>
      <Header />
      <NavBar currentStep={currentIndex} />
      <div className="container mx-auto p-6">
        {currentIndex === 0 && <DataPreparation setContent={setContent} content={content} className='pt-10' />}
        {currentIndex === 1 && <ModelDefinition setContent={setContent} content={content} className='pt-10' />}
        {currentIndex === 2 && <TrainingConfig setContent={setContent} content={content} className='pt-10' />}
        {currentIndex === 3 && <Evaluation setContent={setContent} content={content} className='pt-10' />}
        {currentIndex === 4 && (
          <>
            <Visualization setContent={setContent} content={content} className='pt-10' />
            {codeOutput && (
              <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                <h3 className="font-semibold mb-2">Code Output:</h3>
                <pre className="whitespace-pre-wrap">{codeOutput["original"]}</pre>
              </div>
            )}
          </>
        )}
        {currentIndex === 5 && 
          <>
            <Output userId={2} codebaseId={1}/>
            {codeOutput && (
              <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                <h3 className="font-semibold mb-2">Code Output:</h3>
                <pre className="whitespace-pre-wrap">{codeOutput["original"]}</pre>
              </div>
            )}
          </>
        }

        <div className="flex justify-between w-11/12 mx-auto mt-6">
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

          <button
            className={`px-4 py-2 rounded-lg font-semibold transition-all
              ${isCodeRunning
                ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                : "bg-purple-500 text-white hover:bg-green-600"
              }`}
            onClick={handleNext}
            disabled={isCodeRunning}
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


