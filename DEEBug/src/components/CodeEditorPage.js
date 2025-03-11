import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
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
import { StageComponent, supervisedTemplates, unsupervisedTemplates } from "./CodeTemplates";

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
  const { state } = useLocation();
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [isCodeRunning, setIsCodeRunning] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");
  const [currentIndex, setCurrentIndex] = useState(sections.indexOf(section));
  const [img, setImg] = useState("")
  const user_id = sessionStorage.getItem("userId");
  const [mode, setMode] = useState(state?.mode || "supervised");

  useEffect(() => {
    const storageKey = localStorage.getItem(`fullCode_${codebaseId}_${mode}`);
    const storedCode = localStorage.getItem(storageKey);
    if (storedCode) {
      // If code exists in localStorage, load the section content
      const sectionCode = extractSectionCode(storedCode, section);
      setContent(sectionCode || (mode == "supervised" ? supervisedTemplates[section] : unsupervisedTemplates[section]));
    } else {
      // If no code in localStorage, fetch from backend
      const fetchCodeFromBackend = async () => {
        try {
          const user_id = sessionStorage.getItem("userId");
          if (!user_id) {
            console.error("No user ID found in sessionStorage");
            return;
          }

          const response = await axios.get('/api/get_code', {
            params: { user_id, codebase_id: codebaseId, mode }
          });

          const backendCode = response.data.code;
          const storageKey = `fullCode_${codebaseId}_${mode}`;
          if (backendCode) {
            // If backend returns code, save it to localStorage and set content
            localStorage.setItem(storageKey, backendCode);
            const sectionCode = extractSectionCode(backendCode, section);
            setContent(sectionCode || (mode === "supervised" ? supervisedTemplates[section] : unsupervisedTemplates[section]));
          } else {
            setContent(mode === "supervised" ? supervisedTemplates[section] : unsupervisedTemplates[section])
          }
          // If backendCode is empty, it's a new codebase, so do nothing
        } catch (error) {
          console.error(" Error fetching code from backend:", error);
        }
      };


      fetchCodeFromBackend();
    }
  }, [codebaseId, section, mode]);


  const extractSectionCode = (fullCode, targetSection) => {
    const sectionRegex = new RegExp(`# Section: ${targetSection}\n([\\s\\S]*?)(?=\n# Section:|$)`);
    const match = fullCode.match(sectionRegex);
    return match ? match[1].trim() : "";
  };

  const updateFullCode = (fullCode, sectionName, newContent) => {
    const sectionRegex = new RegExp(`# Section: ${sectionName}\n([\\s\\S]*?)(?=\n# Section:|$)`);

    return fullCode.match(sectionRegex)
      ? fullCode.replace(sectionRegex, `# Section: ${sectionName}\n${newContent.trim()}`)
      : `${fullCode.trim()}\n# Section: ${sectionName}\n${newContent.trim()}`.trim();

    // if (fullCode.match(sectionRegex)) {
    //   // Update existing section
    //   return fullCode.replace(sectionRegex, `# Section: ${sectionName}\n${newContent.trim()}`);
    // } else {
    //   // Append new section only if it doesn't exist
    //   return `${fullCode.trim()}\n# Section: ${sectionName}\n${newContent.trim()}`.trim();
    // }
  };

  const run_code = async () => {
    try {
      const user_id = sessionStorage.getItem("userId");
      const fullCode = localStorage.getItem(`fullCode_${codebaseId}_${mode}`) || "";

      setIsCodeRunning(true);
      setCodeOutput("Running code and generating graph... Please wait.");

      const response = await axios.post(
        '/api/run_code',
        {
          code: fullCode,
          user_id,
          codebase_id: codebaseId,
          mode
        },
        {
          timeout: 30000
        }
      );

      const output = response.data.output || "No output received from server";

      setCodeOutput(output);
      const plotResponse = await axios.get('/api/get_plot', {
        params: {
          user_id,
          codebase_id: codebaseId
        }
      });

      setImg(plotResponse.data.image);

    } catch (error) {
      console.error("Error running code:", error);

      if (error.code === 'ECONNABORTED') {
        setCodeOutput("Request timed out. The code execution took too long.");
      } else {
        setCodeOutput(`Error running the code: ${error.message}`);
      }
    } finally {
      setIsCodeRunning(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      const currentFullCode = localStorage.getItem(`fullCode_${codebaseId}_${mode}`) || "";
      const updatedCode = updateFullCode(currentFullCode, section, content);
      localStorage.setItem(`fullCode_${codebaseId}_${mode}`, updatedCode);

      const prevSection = sections[currentIndex - 1];
      const prevSectionCode = extractSectionCode(updatedCode, prevSection) || (mode === "supervised" ? supervisedTemplates[prevSection] : unsupervisedTemplates[prevSection]);
      setContent(prevSectionCode);

      navigate(`/codebase/edit/${codebaseId}/${prevSection}`);
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = async () => {
    const currentFullCode = localStorage.getItem(`fullCode_${codebaseId}_${mode}`) || "";
    const updatedCode = updateFullCode(currentFullCode, section, content);
    localStorage.setItem(`fullCode_${codebaseId}_${mode}`, updatedCode);

    try {
      console.log(" Sending updated code to backend...");
      const user_id = sessionStorage.getItem("userId");

      const response = await axios.post('/api/save_code', {
        user_id,
        codebase_id: codebaseId,
        code: updatedCode,
        mode,
      });

      console.log(" Code saved successfully:", response.data.message);
    } catch (error) {
      console.error(" Error saving code:", error);
      Swal.fire("Error!", "Failed to save code. Please try again.", "error");
      return; // Stop navigation if save fails
    }

    if (currentIndex < sections.length - 1) {
      const nextSection = sections[currentIndex + 1];
      const nextSectionCode = extractSectionCode(updatedCode, nextSection) || (mode === "supervised" ? supervisedTemplates[nextSection] : unsupervisedTemplates[nextSection]);
      setContent(nextSectionCode);
      navigate(`/codebase/edit/${codebaseId}/${nextSection}`);
      setCurrentIndex(currentIndex + 1);
    } else {
      await run_code();
    }
  };


  return (
    // <div>
    //   <Header />
    //   <NavBar currentStep={currentIndex} />
    //   <div className="container mx-auto p-6">
    //     {currentIndex === 0 && <DataPreparation setContent={setContent} content={content} className='pt-10' />}
    //     {currentIndex === 1 && <ModelDefinition setContent={setContent} content={content} className='pt-10' />}
    //     {currentIndex === 2 && <TrainingConfig setContent={setContent} content={content} className='pt-10' />}
    //     {currentIndex === 3 && <Evaluation setContent={setContent} content={content} className='pt-10' />}
    //     {currentIndex === 4 && (
    //       <>
    //         <Visualization setContent={setContent} content={content} className='pt-10' />
    //       </>
    //     )}
    //     {currentIndex === 5 &&
    //       <>
    //         <Output />
    //         {codeOutput && (
    //           <div className="mt-4 p-4 bg-gray-100 rounded-lg">
    //             <h3 className="font-semibold mb-2">Code Output:</h3>
    //             <pre className="whitespace-pre-wrap">{codeOutput}</pre>
    //             <img src={img} alt="" />
    //           </div>
    //         )}
    //       </>
    //     }

    //     <div className="flex justify-between w-11/12 mx-auto mt-6">
    //       <button
    //         className={`px-4 py-2 rounded-lg font-semibold transition-all 
    //           ${section === "data-preparation"
    //             ? "bg-gray-400 text-gray-200 cursor-not-allowed"
    //             : "bg-purple-500 text-white hover:bg-red-600"
    //           }`}
    //         onClick={handlePrev}
    //         disabled={section === "data-preparation"}
    //       >
    //         Previous
    //       </button>

    //       <button
    //         className={`px-4 py-2 rounded-lg font-semibold transition-all
    //           ${isCodeRunning
    //             ? "bg-gray-400 text-gray-200 cursor-not-allowed"
    //             : "bg-purple-500 text-white hover:bg-green-600"
    //           }`}
    //         onClick={handleNext}
    //         disabled={isCodeRunning}
    //       >
    //         {section === "output" ? "Run Code" : "Next"}
    //       </button>
    //     </div>
    //   </div>
    //   <Footer />
    // </div>
    <div>
      <Header />
      <NavBar currentStep={currentIndex} />
      <div className="container mx-auto p-6">
        <StageComponent section={section} mode={mode} content={content} setContent={setContent} />
        {currentIndex === sections.length - 1 && codeOutput && (
          <div className="mt-4 p-4 bg-gray-100 rounded-lg">
            <h3 className="font-semibold mb-2">Code Output:</h3>
            <pre className="whitespace-pre-wrap">{codeOutput}</pre>
          </div>
        )}
        <div className="flex justify-between w-11/12 mx-auto mt-6">
          <button
            className={`px-4 py-2 rounded-lg font-semibold ${currentIndex === 0 ? "bg-gray-400 text-gray-200 cursor-not-allowed" : "bg-purple-500 text-white hover:bg-red-600"}`}
            onClick={handlePrev}
            disabled={currentIndex === 0}
          >
            Previous
          </button>
          <button
            className={`px-4 py-2 rounded-lg font-semibold ${isCodeRunning ? "bg-gray-400 text-gray-200 cursor-not-allowed" : "bg-purple-500 text-white hover:bg-green-600"}`}
            onClick={handleNext}
            disabled={isCodeRunning}
          >
            {currentIndex === sections.length - 1 ? "Run Code" : "Next"}
          </button>
        </div>
      </div>
      <Footer/>
    </div>
  );
};

export default CodeEditorPage;