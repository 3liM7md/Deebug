import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Header from "../ui/Header";
import Footer from "../ui/Footer";
import NavBar from "../ui/NavBar";
import Swal from "sweetalert2";
import QueryBox from "../ui/QueryBox";
import VerticalProgressBar from "../ui/VerticalProgressBar";
import { Editor } from "@monaco-editor/react";
import { supervisedTemplates, unsupervisedTemplates, getEditableRanges } from "../codebase/CodeTemplates";
import { GoogleGenerativeAI } from "@google/generative-ai";
import codebaseService from '../../services/codebaseService';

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
  const [content, setContent] = useState({});
  const [isCodeRunning, setIsCodeRunning] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");
  const [img, setImg] = useState("")
  const [dropdownValues, setDropdownValues] = useState({});
  const [filepaths, setFilepaths] = useState([]);
  const user_id = sessionStorage.getItem("userId");
  const [mode, setMode] = useState(state?.mode || sessionStorage.getItem("mode") || "supervised");
  const currentTemplates = mode === "supervised" ? supervisedTemplates : unsupervisedTemplates;
  const [progress, setProgress] = useState(0);

  const lastValidContents = useRef({});
  const editorRefs = useRef({});
  const monacoRefs = useRef({});

  const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
  });

  const [chatbox, setChatbox] = useState(''); 
  const [chatboxStatus, setChatboxStatus] = useState(''); 
  const [geminiChatboxResponse, setGeminiChatboxResponse] = useState('');
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    const fetchCode = async () => {
      try {
        if (!user_id) {
          console.error("No user ID found in sessionStorage");
          return;
        }


        let storedCode = JSON.parse(localStorage.getItem(`codebase_${codebaseId}`) || '{}');

        // First try to get code from backend if localStorage is empty
        if (Object.keys(storedCode).length === 0) {
          const codeData = await codebaseService.getCode(user_id, codebaseId);

          if (codeData.code && typeof codeData.code === "string" &&
            codeData.code !== "# New Codebase\n\n# Start coding here...") {
            try {
              // Parse the backend code into sections
              const backendCode = codeData.code;
              const sections = backendCode.split('# Section: ');
              const parsedCode = {};

              sections.forEach(section => {
                if (section.trim()) {
                  const sectionNameEnd = section.indexOf('\n');
                  const sectionName = section.substring(0, sectionNameEnd).trim();
                  const sectionContent = section.substring(sectionNameEnd).trim();
                  parsedCode[sectionName] = sectionContent;
                }
              });

              if (Object.keys(parsedCode).length > 0) {
                storedCode = parsedCode;
                localStorage.setItem(`codebase_${codebaseId}`, JSON.stringify(parsedCode));
              } else {
                // Fallback to templates if parsing fails
                storedCode = { ...currentTemplates };
                localStorage.setItem(`codebase_${codebaseId}`, JSON.stringify(storedCode));
              }
            } catch (error) {
              console.error("Error parsing backend code:", error);
              storedCode = { ...currentTemplates };
              localStorage.setItem(`codebase_${codebaseId}`, JSON.stringify(storedCode));
            }
          } else {
            // Initialize with templates if no backend code exists
            storedCode = { ...currentTemplates };
            localStorage.setItem(`codebase_${codebaseId}`, JSON.stringify(storedCode));
          }
        }

    setContent(storedCode);

        // Additional check to sync with backend (original code)
        const syncCodeData = await codebaseService.getCode(user_id, codebaseId);

        if (syncCodeData.code && typeof syncCodeData.code === "string" &&
          syncCodeData.code !== "# New Codebase\n\n# Start coding here...") {
          try {
            const parsedCode = parseBackendCode(syncCodeData.code);
            if (Object.keys(parsedCode).length > 0) {
              setContent(parsedCode);
              localStorage.setItem(`codebase_${codebaseId}`, JSON.stringify(parsedCode));
            }
          } catch (error) {
            console.error("Error parsing saved code:", error);
          }
        }
      } catch (error) {
        console.error("Error fetching code from backend:", error);
      }
    };

    // Helper function to parse backend code into sections
    const parseBackendCode = (code) => {
      const sections = code.split('# Section: ');
      const parsedCode = {};

      sections.forEach(section => {
        if (section.trim()) {
          const sectionNameEnd = section.indexOf('\n');
          const sectionName = section.substring(0, sectionNameEnd).trim();
          const sectionContent = section.substring(sectionNameEnd).trim();
          parsedCode[sectionName] = sectionContent;
        }
      });

      return parsedCode;
    };

    const fetchFilepaths = async () => {
      try {
        const filepathsData = await codebaseService.getFilepaths();
        console.log(filepathsData)
        setFilepaths(filepathsData)
      } catch (error) {
        console.log(error.message)
      }
    }
    fetchFilepaths()


    fetchCode();
  }, [codebaseId]);

  useEffect(() => {
    // Update refs when content changes
    Object.keys(content).forEach((section) => {
      lastValidContents.current[section] = content[section];
    });
  }, [content]);

  const saveCode = (section, newValue) => {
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


    const storedCode = JSON.parse(localStorage.getItem(`codebase_${codebaseId}`) || '{}');


    const newStoredCode = {
      ...storedCode,
      [section]: newValue
    };


    localStorage.setItem(`codebase_${codebaseId}`, JSON.stringify(newStoredCode));
    console.log(`Section ${section} saved to localStorage`);
  };

  const handleDropdownChange = async (section, value) => {
    setDropdownValues((prev) => ({ ...prev, [section]: value }));
    try {
      await codebaseService.saveCode(
        user_id,
        codebaseId,
        JSON.stringify({ ...content, [section]: `# Selected Option: ${value}\n` + content[section] })
      );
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

      const storedCode = JSON.parse(localStorage.getItem(`codebase_${codebaseId}`) || '{}');
      const fullCode = Object.keys(storedCode)
        .map(section => `# Section: ${section}\n${storedCode[section]}`)
        .join("\n\n");


      const runResult = await codebaseService.runCode(
        fullCode,
        user_id,
        codebaseId,
        mode,
        localStorage.getItem(`filepath_${codebaseId}`)
      );

      setCodeOutput(runResult.output || "No output received from server");
      setProgress(60);

      const plotData = await codebaseService.getPlot(user_id, codebaseId);

      setImg(plotData.image);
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
    localStorage.setItem(`filepath_${codebaseId}`, e.target.value)
  }

  //save chathistory
  useEffect(() => {
  const saved = localStorage.getItem('chatHistory');
  if (saved) {
    setChatHistory(JSON.parse(saved));
  }
}, []);

//load chat history
useEffect(() => {
  if (chatHistory.length > 0) {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  }
}, [chatHistory]);

  // Handles the chatbox
  const handleChatbox = async () => {
    if (!chatbox.trim()) {
      setChatboxStatus('Please provide your query.');
      return;
    }
  
    try {
      setGeminiLoading(true)
      const userMessage = chatbox.trim();

      // Add user's message to chat history
      setChatHistory(prev => [...prev, { role: "user", text: userMessage }]);
      
      const chat = model.startChat({
        history: chatHistory.map(entry => ({
          role: entry.role,
          parts: [{text: entry.text}]
        }))
      });

      // Send the Query to Gemini for processing
      const geminiResponse = await chat.sendMessage(userMessage);
      const processedQuery = geminiResponse.response.text();
      // Add model's message to chat history
      setChatHistory(prev => [...prev, { role: "model", text: processedQuery }]);
      setChatboxStatus('Query processed successfully!');
      setChatbox(''); 
    } catch (error) {
      console.error("Error processing query with Gemini:", error);
      setChatboxStatus('Error processing query. Please try again.');
    } finally {
      setGeminiLoading(false);
    }

    setTimeout(() => setChatboxStatus(''), 3000);
  };


  return (
    <div>
      <Header />
      <NavBar currentStep={0} />
      <div className="container mx-auto max-w-[60%] ml-20 p-6">

        <h1 className="text-center font-bold text-4xl pb-10">Code Editor</h1>
        <select onChange={handleFilepathChange} className="bg-purple-500 text-white font-medium rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-purple-700">
          <option value="-- Select a Filepath --" disabled selected>-- Select a Filepath --</option>
          {filepaths.map((filepath, index) => {
            return (
              <option key={index} value={filepath}>{filepath}</option>
            )
          })}
        </select>
        {Object.keys(currentTemplates).map((section) => (
          <div key={section} className="mb-6">
            <h2 id={section} className="scroll-mt-32 font-bold text-2xl pb-4 capitalize">
              {section.replace("-", " ")}
            </h2>
            <Editor
              height="300px"
              defaultLanguage="python"
              theme="vs-dark"
              value={content[section] || currentTemplates[section]}
              onMount={(editor, monaco) => handleEditorMount(editor, monaco, section)}
              options={{
                fontSize: 14, automaticLayout: true, readOnly: false, wordWrap: "on",
                minimap: { enabled: false },
                scrollbar: { vertical: "auto" },
                renderWhitespace: "all",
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
          <div>
            <h2 className="text-xl font-semibold mb-2">Model Output</h2>
            {codeOutput && (
              <pre className="p-2 rounded max-h-48 overflow-auto whitespace-pre-wrap text-sm">{codeOutput}</pre>
            )}
            {img && <img src={img} alt="Visualization" className="mt-4 mx-auto max-h-40 object-contain" />}
          </div>

          <div className="feedback-container">
            <h4 className="feedback-heading">Enter Query</h4>
            <textarea
              className="w-full p-2 border rounded"
              rows="4"
              value={chatbox}
              onChange={(e) => setChatbox(e.target.value)}
              placeholder="Type your query here..."
            />
            <button
              onClick={handleChatbox}
              className="mt-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded"
            >
              Send Query
            </button>
            {chatboxStatus && <div className="text-sm mt-2 text-gray-600">{chatboxStatus}</div>}
          </div>

          {[...chatHistory].reverse().map((msg, idx) => (
            <div key={idx} className={`my-2 ${msg.role === 'user' ? 'text-blue-600' : 'text-green-700'}`}>
              <strong>{msg.role === 'user' ? 'You' : 'Gemini'}:</strong> {msg.text}
            </div>
          ))}
        </div>

      </div>
      <VerticalProgressBar />
      {/* <QueryBox /> */}
      <Footer />
    </div>
  );
};

export default CodeEditorPage;