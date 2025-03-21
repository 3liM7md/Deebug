import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import axios from 'axios';
import NavBar from "./NavBar";
import Swal from "sweetalert2";
import { Editor } from "@monaco-editor/react";
import { supervisedTemplates, unsupervisedTemplates, getEditableRanges } from "./CodeTemplates";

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
  const [img, setImg] = useState("")
  const [dropdownValues, setDropdownValues] = useState({});
  const user_id = sessionStorage.getItem("userId");
  const [mode, setMode] = useState(state?.mode || sessionStorage.getItem("mode") || "supervised");
  const currentTemplates = mode === "supervised" ? supervisedTemplates : unsupervisedTemplates;

  const lastValidContents = useRef({});
  const editorRefs = useRef({});
  const monacoRefs = useRef({});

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

        if (response.data.code) {
          try {
            const parsedCode = typeof response.data.code === "string"
              ? JSON.parse(response.data.code)
              : response.data.code;

            setContent(parsedCode);
          } catch (error) {
            console.error("Error parsing saved code:", error);
            console.log("Raw response:", response.data.code);
            setContent(currentTemplates);
          }
        }
      } catch (error) {
        console.error("Error fetching code from backend:", error);
      }
    };

    fetchCode();
  }, [codebaseId]);

  useEffect(() => {
    // Update refs when content changes
    Object.keys(content).forEach((section) => {
      lastValidContents.current[section] = content[section];
    });
  }, [content]);

  const saveCode = async (section, newValue) => {
    let isValid = true;

    switch (section) {
      case "data-preparation":
        if (mode === "supervised") {
          isValid = newValue.includes("X = df[") &&
            newValue.includes("Y = df['Label']") &&
            newValue.includes("train_test_split");
        } else { // Unsupervised
          isValid = newValue.includes("X = ") &&
            newValue.includes("Y = None") &&
            newValue.includes("train_test_split");
        }
        break;

      case "model-definition":
        isValid = newValue.includes("Sequential([") &&
          newValue.includes("Dense(");
        if (mode === "unsupervised") {
          isValid = isValid && newValue.match(/Dense\(.*input_dim=2.*\)/) &&
            newValue.match(/Dense\(2.*activation=['\"]sigmoid['\"]\)/);
        }
        break;

      case "training-configuration":
        if (mode === "supervised") {
          isValid = newValue.includes("model.compile") &&
            newValue.includes("binary_crossentropy") &&
            newValue.includes("model.fit");
        } else { // Unsupervised
          isValid = newValue.includes("model.compile") &&
            newValue.includes("'mse'") &&
            newValue.includes("model.fit");
        }
        break;

      case "evaluation":
        if (mode === "supervised") {
          isValid = newValue.includes("loss") &&
            newValue.includes("accuracy") &&
            newValue.includes("confusion_matrix");
        } else { // Unsupervised
          isValid = newValue.includes("mean_squared_error") &&
            newValue.includes("mean_absolute_error") &&
            newValue.includes("explained_variance_ratio");
        }
        break;

      case "visualization":
        if (mode === "supervised") {
          isValid = newValue.includes("plt.plot") &&
            newValue.includes("accuracy") &&
            newValue.includes("loss");
        } else { // Unsupervised
          isValid = newValue.includes("plt.subplot") &&
            newValue.includes("MSE") &&
            newValue.includes("Loss");
        }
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
      await axios.post("/api/save_code", {
        user_id,
        codebase_id: codebaseId,
        code: JSON.stringify(updatedContent),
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

  const handleEditorMount = (editor, monaco, section) => {
    editorRefs.current[section] = editor;
    monacoRefs.current[section] = monaco;

    // Initialize last valid content
    lastValidContents.current[section] = content[section] || currentTemplates[section];

    // Set up change listener
    editor.onDidChangeModelContent((event) => {
      // Dynamically calculate editable ranges based on the current content
      const editableRanges = getEditableRanges(content[section] || currentTemplates[section]);

      if (!editableRanges[mode][section]) return;

      const changes = event.changes;
      const currentValue = editor.getValue();
      const sectionRanges = editableRanges[mode][section].map(range =>
        new monaco.Range(range.startLine, range.startCol, range.endLine, range.endCol)
      );

      // Check if any change is outside editable ranges
      const invalidChange = changes.some(change => {
        const changeRange = new monaco.Range(
          change.range.startLineNumber,
          change.range.startColumn + 1,
          change.range.endLineNumber,
          change.range.endColumn
        );

        return !sectionRanges.some(editableRange =>
          monaco.Range.areIntersecting(changeRange, editableRange)
        );
      });

      if (invalidChange) {
        // Revert to last valid content
        editor.setValue(lastValidContents.current[section]);
      } else {
        // Update last valid content if all changes are valid
        lastValidContents.current[section] = currentValue;
        saveCode(section, currentValue);
      }
    });
  };

  const runCode = async () => {
    try {
      setIsCodeRunning(true);
      setCodeOutput("Running code and generating graph... Please wait.");

      const response = await axios.post("/api/run_code", {
        code: JSON.stringify(content),
        user_id,
        codebase_id: codebaseId,
      });

      setCodeOutput(response.data.output || "No output received from server");

      const plotResponse = await axios.get("/api/get_plot", {
        params: { user_id, codebase_id: codebaseId },
      });

      setImg(plotResponse.data.image);
    } catch (error) {
      console.error("Error running code:", error);
      setCodeOutput("Error running the code.");
    } finally {
      setIsCodeRunning(false);
    }
  };

  return (
    <div>
      <Header />
      <NavBar currentStep={0} />
      <div className="container mx-auto p-6">
        <h1 className="text-center font-bold text-4xl pb-10">Code Editor</h1>
        {Object.keys(currentTemplates).map((section) => (
          <div key={section} className="mb-6">
            <h2 className="font-bold text-2xl pb-4 capitalize">
              {section.replace("-", " ")}
            </h2>
            <Editor
              height="300px"
              defaultLanguage="python"
              theme="vs-dark"
              value={content[section] || currentTemplates[section]}
              onMount={(editor, monaco) => handleEditorMount(editor, monaco, section)}
              options={{ fontSize: 14, automaticLayout: true, readOnly: false }}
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
        {codeOutput && <pre className="mt-4 p-4 bg-gray-100">{codeOutput}</pre>}
        {img && <img src={img} alt="Visualization" className="mt-4 mx-auto" />}
      </div>
      <Footer />
    </div>
  );
};

export default CodeEditorPage;