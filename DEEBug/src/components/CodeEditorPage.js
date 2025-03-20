import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import NavBar from "./NavBar";
import axios from "axios";
import Swal from "sweetalert2";
import QueryBox from "./QueryBox"; 
import VerticalProgressBar from "./VerticalProgressBar"; 
import { Editor } from "@monaco-editor/react";

const sectionTemplates = {
  "data-preparation": `# Section: data-preparation
import pandas as pd

def load_data():
    """Load data from CSV file."""
    df = pd.read_csv()  # Users can modify only 'filepath'
    return df`,

  "model-definition": `# Section: model-definition
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense

def build_model():
    """Define the machine learning model."""
    model = Sequential([
        Dense(64, activation='relu', input_shape=(10,)),  # Users can modify layers inside Sequential
        Dense(1, activation='sigmoid')
    ])
    return model`,

  "training-configuration": `# Section: training-configuration
def train_model(model, data, labels):
    """Train the model with the given data."""
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    history = model.fit(data, labels, epochs=10, batch_size=32)  # Users can modify epochs and batch_size
    return history`,

  "evaluation": `# Section: evaluation
def evaluate_model(model, test_data, test_labels):
    """Evaluate the trained model."""
    loss, accuracy = model.evaluate(test_data, test_labels)  # Users cannot modify loss and accuracy variables
    return {'loss': loss, 'accuracy': accuracy}`,

  "visualization": `# Section: visualization
import matplotlib.pyplot as plt

def visualize_results(history):
    """Visualize training results."""
    plt.plot(history.history['accuracy'], label='accuracy')  # Users can modify labels, colors, styles
    plt.plot(history.history['loss'], label='loss')
    plt.legend()
    plt.show()`
};


const CodeEditorPage = () => {
  const { codebaseId } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState(sectionTemplates);
  const [isCodeRunning, setIsCodeRunning] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");
  const [img, setImg] = useState("");
  const [dropdownValues, setDropdownValues] = useState({});
  const [filepaths, setFilepaths] = useState([]);
  const user_id = sessionStorage.getItem("useId");
  const [progress, setProgress] = useState(0); 

  useEffect(() => {
    const fetchCode = async () => {
      try {
        if (!user_id) {
          console.error("No user ID found in sessionStorage");
          return;
        }
    
        const response = await axios.get("/api/get_code", {
          params: { user_id, codebase_id: codebaseId },
        });
    
        console.log("Fetched response:", response.data);
    
        let parsedCode = { ...sectionTemplates }; // Start with the default templates

      if (response.data.code) {
        try {
          const codeString = response.data.code;
          const sections = codeString.split(/# Section: /).filter(section => section.trim() !== "");

          sections.forEach(section => {
            const sectionName = section.split("\n")[0].trim();
            const sectionContent = section.split("\n").slice(1).join("\n").trim();
            parsedCode[sectionName] = sectionContent;
          });
        } catch (error) {
          console.error("Error parsing saved code:", error);
          console.log("Raw response:", response.data.code);
        }
      }

      setContent(parsedCode); // Set content with all sections
    } catch (error) {
        console.error("Error fetching code from backend:", error);
        setContent(sectionTemplates);
      }
    };

    const fetchFilepaths = async () => {
  
  
      try {

          const response = await axios.get("/api/get_filepaths");

          console.log(response)

          setFilepaths(response.data)
      } catch(error) {

      }
  }
    
  fetchFilepaths()
  fetchCode();
  }, [codebaseId]);
  
  const saveCode = async (section, newValue) => {
    let isValid = true;

    switch (section) {
      case "data-preparation":
  isValid = /^# Section: data-preparation\nimport pandas as pd\n\n\ndef load_data\(filepath\):\n\s{4}""".*?"""\n\s{4}df = pd\.read_csv\(filepath\)\n\s{4}return df$/s.test(newValue);
  break;

case "model-definition":
  isValid = newValue.includes("Sequential([") &&
            newValue.includes("Dense") &&
            !newValue.includes("def build_model():") &&
            !newValue.includes("return model");
  break;

case "training-configuration":
  isValid = newValue.includes("model.fit(") &&
            newValue.includes("epochs=") &&
            newValue.includes("batch_size=") &&
            !newValue.includes("def train_model(") &&
            !newValue.includes("return history");
  break;

case "evaluation":
  isValid = newValue.includes("loss") &&
            newValue.includes("accuracy") &&
            newValue.includes("return {'loss': loss, 'accuracy': accuracy}") &&
            !newValue.includes("def evaluate_model(");
  break;

case "visualization":
  isValid = newValue.includes("plt.plot(") &&
            newValue.includes("label=") &&
            !newValue.includes("def visualize_results(");
  break;

      default:
        isValid = false;
    }

    if (!isValid) {
      Swal.fire("Error", "You cannot remove essential parts of this section!", "error");
      return;
    }

    const updatedContent = { ...content, [section]: newValue };
    setContent(updatedContent);
    try {
      // Combine all sections into a single string
      const fullCode = Object.keys(updatedContent)
        .map(section => `# Section: ${section}\n${updatedContent[section]}`)
        .join("\n\n");
  
      // Send the full code to the backend
      await axios.post("/api/save_code", {
        user_id,
        codebase_id: codebaseId,
        code: fullCode,
      });
      console.log("Code saved successfully");
    } catch (error) {
      console.error("Error saving code:", error);
    }
  };
  
  
  

  const handleDropdownChange = async (section, value) => {
    setDropdownValues((prev) => ({ ...prev, [section]: value }));
    try {
      await axios.post("/api/save_code", {
        user_id,
        codebase_id: codebaseId,
        code: JSON.stringify({ ...content, [section]: `# Selected Option: ${value}\n` + content[section] })
      });
      console.log("Dropdown selection saved");
    } catch (error) {
      console.error("Error saving dropdown selection:", error);
    }
  };

  const runCode = async () => {
    try {
      setIsCodeRunning(true);
      setCodeOutput("Running code and generating graph... Please wait.");

      // Combine all sections into a single string
      const fullCode = Object.keys(content)
        .map(section => `# Section: ${section}\n${content[section]}`)
        .join("\n\n");

      // Save the combined code to the backend
      await axios.post("/api/save_code", {
        user_id,
        codebase_id: codebaseId,
        code: fullCode,
      });

      // Run the code
      const response = await axios.post("/api/run_code", {
        code: fullCode,
        user_id,
        codebase_id: codebaseId,
      });

      setCodeOutput(response.data.output || "No output received from server");
      setProgress(60);

      const plotResponse = await axios.get("/api/get_plot", {
        params: { user_id, codebase_id: codebaseId },
      });

      setImg(plotResponse.data.image);
    } catch (error) {
      console.error("Error running code:", error);
      setCodeOutput("Error running the code.");
    } finally {
      setTimeout(() => {
      setIsCodeRunning(false);
      setProgress(0); 
        }, 1000);
    }
  };

  const handleFilepathChange = (e) => {
    
    setContent(prev => {
      
      return { ...prev, "data-preparation" : `# Section: data-preparation
import pandas as pd

def load_data():
    """Load data from CSV file."""
    df = pd.read_csv(${e.target.value})  # Users can modify only 'filepath'
    return df`}
    })
    
  }

  

  return (
    <div>
      <Header />
      <NavBar currentStep={0} />
      <div className="container mx-auto max-w-[60%] ml-20 p-6">

        <h1 className="text-center font-bold text-4xl pb-10">Code Editor</h1>
        <select  onChange={handleFilepathChange} className="bg-purple-500 text-white font-medium rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-purple-700">
          <option value="-- Select a Filepath --" disabled selected>-- Select a Filepath --</option>
            {filepaths.map((filepath, index) => {
              return (
                <option key={index} value={filepath}>{filepath}</option>
                )
            })}
        </select>
        {Object.keys(sectionTemplates).map((section) => (
          <div key={section} className="mb-6">
            <h2 className="font-bold text-2xl pb-4 capitalize">{section.replace("-", " ")}</h2>
            <Editor
  height="300px"
  defaultLanguage="python"
  theme="vs-dark"
  value={content[section] || sectionTemplates[section]}
  onChange={(newValue) => saveCode(section, newValue)}
  options={{
    fontSize: 14,
    automaticLayout: true,
    readOnly: false,
    wordWrap: "on",
    minimap: { enabled: false },
    scrollbar: { vertical: "auto" },
    renderWhitespace: "all",
    readOnly: false, 
  }}
/>

          </div>
        ))}
        <div className="text-center mt-6">
          <button
            onClick={runCode}
            disabled={isCodeRunning}
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition"
          >
            {isCodeRunning ? "Running..." : "Run Code"}
          </button>
        </div>
        <div className="output-container">
          <h2 className="text-xl font-semibold">Model Output</h2>
          {codeOutput && (
            <pre className="output-text">{codeOutput}</pre>
          )}        
          {img && <img src={img} alt="Visualization" className="mt-4 mx-auto" />}
      </div>
      </div>
      <VerticalProgressBar />
      <QueryBox />
      <Footer />
    </div>
  );
};

export default CodeEditorPage;
