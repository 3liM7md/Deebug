import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
        {/* <h2 className="text-2xl font-bold text-purple-700 mb-4">
          {section.replace("-", " ").toUpperCase()}
        </h2> */}

        {
          currentIndex === 0 && <DataPreparation setContent ={setContent} content = {content} className='pt-10'/>
        }
        {
          currentIndex === 1 && <ModelDefinition setContent ={setContent} content = {content} className='pt-10'/>
        }
        {
          currentIndex === 2 && <TrainingConfig setContent ={setContent} content = {content} className='pt-10'/>
        }
        {
          currentIndex === 3 && <Evaulation setContent ={setContent} content = {content} className='pt-10'/>
        }
        {
          currentIndex === 4 && <Visualization setContent ={setContent} content = {content} className='pt-10'/>
        }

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
