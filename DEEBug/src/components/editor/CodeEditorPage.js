import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Header from "../ui/Header";
import Footer from "../ui/Footer";
import NavBar from "../ui/NavBar";
import Swal from "sweetalert2";
import VerticalProgressBar from "../ui/VerticalProgressBar";
import { Editor } from "@monaco-editor/react";
import { Play } from "lucide-react";
import {
  supervisedTemplates,
  unsupervisedTemplates,
  getEditableRanges,
} from "../codebase/CodeTemplates";
import codebaseService from "../../services/codebaseService";
import { ChatContext } from "../editor/ChatContext";
import ReactMarkdown from "react-markdown";

const sections = [
  "data-preparation",
  "model-definition",
  "training-configuration",
  "evaluation",
  "visualization",
  "output",
];

const CodeEditorPage = () => {
  const { codebaseId, section } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [content, setContent] = useState({});
  const [isCodeRunning, setIsCodeRunning] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");
  const [img, setImg] = useState("");
  const [dropdownValues, setDropdownValues] = useState({});
  const [filepaths, setFilepaths] = useState([]);
  const user_id = sessionStorage.getItem("userId");
  const [mode, setMode] = useState(
    state?.mode || sessionStorage.getItem("mode") || "supervised"
  );
  const currentTemplates =
    mode === "supervised" ? supervisedTemplates : unsupervisedTemplates;
  const [progress, setProgress] = useState(0);

  const [collapsedSections, setCollapsedSections] = useState({});

  const lastValidContents = useRef({});
  const editorRefs = useRef({});
  const monacoRefs = useRef({});

  const {
    chatbox,
    setChatbox,
    chatboxStatus,
    chatHistory,
    handleChatbox,
    resetChat,
    geminiLoading,
    selectedModel,
    setSelectedModel,
    availableModels,
  } = useContext(ChatContext);

  useEffect(() => {
    const fetchCode = async () => {
      try {
        if (!user_id) {
          console.error("No user ID found in sessionStorage");
          return;
        }

        let storedCode = JSON.parse(
          localStorage.getItem(`codebase_${codebaseId}`) || "{}"
        );

        // First try to get code from backend if localStorage is empty
        if (Object.keys(storedCode).length === 0) {
          const codeData = await codebaseService.getCode(user_id, codebaseId);

          if (
            codeData.code &&
            typeof codeData.code === "string" &&
            codeData.code !== "# New Codebase\n\n# Start coding here..."
          ) {
            try {
              // Parse the backend code into sections
              const backendCode = codeData.code;
              const sections = backendCode.split("# Section: ");
              const parsedCode = {};

              sections.forEach((section) => {
                if (section.trim()) {
                  const sectionNameEnd = section.indexOf("\n");
                  const sectionName = section
                    .substring(0, sectionNameEnd)
                    .trim();
                  const sectionContent = section
                    .substring(sectionNameEnd)
                    .trim();
                  parsedCode[sectionName] = sectionContent;
                }
              });

              if (Object.keys(parsedCode).length > 0) {
                storedCode = parsedCode;
                localStorage.setItem(
                  `codebase_${codebaseId}`,
                  JSON.stringify(parsedCode)
                );
              } else {
                // Fallback to templates if parsing fails
                storedCode = { ...currentTemplates };
                localStorage.setItem(
                  `codebase_${codebaseId}`,
                  JSON.stringify(storedCode)
                );
              }
            } catch (error) {
              console.error("Error parsing backend code:", error);
              storedCode = { ...currentTemplates };
              localStorage.setItem(
                `codebase_${codebaseId}`,
                JSON.stringify(storedCode)
              );
            }
          } else {
            // Initialize with templates if no backend code exists
            storedCode = { ...currentTemplates };
            localStorage.setItem(
              `codebase_${codebaseId}`,
              JSON.stringify(storedCode)
            );
          }
        }

        setContent(storedCode);

        // Additional check to sync with backend (original code)
        const syncCodeData = await codebaseService.getCode(user_id, codebaseId);

        if (
          syncCodeData.code &&
          typeof syncCodeData.code === "string" &&
          syncCodeData.code !== "# New Codebase\n\n# Start coding here..."
        ) {
          try {
            const parsedCode = parseBackendCode(syncCodeData.code);
            if (Object.keys(parsedCode).length > 0) {
              setContent(parsedCode);
              localStorage.setItem(
                `codebase_${codebaseId}`,
                JSON.stringify(parsedCode)
              );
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
      const sections = code.split("# Section: ");
      const parsedCode = {};

      sections.forEach((section) => {
        if (section.trim()) {
          const sectionNameEnd = section.indexOf("\n");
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
        console.log(filepathsData);
        setFilepaths(filepathsData);
      } catch (error) {
        console.log(error.message);
      }
    };
    fetchFilepaths();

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
          isValid =
            newValue.includes("X = df[") &&
            newValue.includes("Y = df['Label']") &&
            newValue.includes("train_test_split");
        } else {
          // Unsupervised
          isValid =
            newValue.includes("X = ") &&
            newValue.includes("Y = None") &&
            newValue.includes("train_test_split");
        }
        break;

      case "model-definition":
        isValid =
          newValue.includes("Sequential([") && newValue.includes("Dense(");
        if (mode === "unsupervised") {
          isValid =
            isValid &&
            newValue.match(/Dense\(.*input_dim=2.*\)/) &&
            newValue.match(/Dense\(2.*activation=['"]sigmoid['"]\)/);
        }
        break;

      case "training-configuration":
        if (mode === "supervised") {
          isValid =
            newValue.includes("model.compile") &&
            newValue.includes("binary_crossentropy") &&
            newValue.includes("model.fit");
        } else {
          // Unsupervised
          isValid =
            newValue.includes("model.compile") &&
            newValue.includes("'mse'") &&
            newValue.includes("model.fit");
        }
        break;

      case "evaluation":
        if (mode === "supervised") {
          isValid =
            newValue.includes("loss") &&
            newValue.includes("accuracy") &&
            newValue.includes("confusion_matrix");
        } else {
          // Unsupervised
          isValid =
            newValue.includes("mean_squared_error") &&
            newValue.includes("mean_absolute_error") &&
            newValue.includes("explained_variance_ratio");
        }
        break;

      case "visualization":
        if (mode === "supervised") {
          isValid =
            newValue.includes("plt.plot") &&
            newValue.includes("accuracy") &&
            newValue.includes("loss");
        } else {
          // Unsupervised
          isValid =
            newValue.includes("plt.subplot") &&
            newValue.includes("MSE") &&
            newValue.includes("Loss");
        }
        break;

      default:
        isValid = false;
    }

    if (!isValid) {
      Swal.fire(
        "Error",
        "You cannot remove essential parts of this section!",
        "error"
      );
      return;
    }

    const updatedContent = { ...content, [section]: newValue };
    setContent(updatedContent);

    const storedCode = JSON.parse(
      localStorage.getItem(`codebase_${codebaseId}`) || "{}"
    );

    const newStoredCode = {
      ...storedCode,
      [section]: newValue,
    };

    localStorage.setItem(
      `codebase_${codebaseId}`,
      JSON.stringify(newStoredCode)
    );
    console.log(`Section ${section} saved to localStorage`);
  };

  const handleDropdownChange = async (section, value) => {
    setDropdownValues((prev) => ({ ...prev, [section]: value }));
    try {
      await codebaseService.saveCode(
        user_id,
        codebaseId,
        JSON.stringify({
          ...content,
          [section]: `# Selected Option: ${value}\n` + content[section],
        })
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
    lastValidContents.current[section] =
      content[section] || currentTemplates[section];

    // Set up change listener
    editor.onDidChangeModelContent((event) => {
      // Dynamically calculate editable ranges based on the current content
      const editableRanges = getEditableRanges(
        content[section] || currentTemplates[section]
      );

      if (!editableRanges[mode][section]) return;

      const changes = event.changes;
      const currentValue = editor.getValue();
      const sectionRanges = editableRanges[mode][section].map(
        (range) =>
          new monaco.Range(
            range.startLine,
            range.startCol,
            range.endLine,
            range.endCol
          )
      );

      // Check if any change is outside editable ranges
      const invalidChange = changes.some((change) => {
        const changeRange = new monaco.Range(
          change.range.startLineNumber,
          change.range.startColumn + 1,
          change.range.endLineNumber,
          change.range.endColumn
        );

        return !sectionRanges.some((editableRange) =>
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
      const start = Date.now();
      setIsCodeRunning(true);
      setCodeOutput("Running code and generating graph... Please wait.");

      const storedCode = JSON.parse(
        localStorage.getItem(`codebase_${codebaseId}`) || "{}"
      );
      const fullCode = Object.keys(storedCode)
        .map((section) => `# Section: ${section}\n${storedCode[section]}`)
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

      //calculate run time
      const end = Date.now();
      const duration = end - start; //ms
      const durationInSec = duration / 1000; //s
      console.log(
        `Code executed in ${duration} ms` + ` or in ${durationInSec} s`
      );
      localStorage.setItem("runTime", duration);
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
    localStorage.setItem(`filepath_${codebaseId}`, e.target.value);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800">
      <Header />
      <NavBar currentStep={0} />

      {/* MAIN LAYOUT */}
      <div className="flex flex-col lg:flex-row w-full px-4 lg:px-10 gap-6 mt-6 lg:mt-10">
        {/* LEFT — EDITOR & STATS */}
        <div className="w-full lg:w-4/5">
          <div className="bg-white rounded-2xl shadow-sm border p-4 sm:p-6 lg:p-8">
            {/* HEADER + RUN BUTTON */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-6 sm:mb-8">
              <div>
                <span className="block text-slate-500 text-xs sm:text-sm font-semibold uppercase tracking-wide mb-1">
                  Workspace
                </span>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Code Editor
                </div>
                <p className="text-slate-500 text-xs sm:text-sm mt-2 max-w-xl">
                  Execute code, inspect diagnostics, and push fixes across the
                  DEEbug pipeline.
                </p>
              </div>

              {/* RUN BUTTON */}
              <button
                onClick={runCode}
                disabled={isCodeRunning}
                className="flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white font-semibold px-4 py-2.5 sm:px-6 sm:py-3 rounded-full shadow transition w-full sm:w-auto"
              >
                <Play size={18} />
                {isCodeRunning ? "Running..." : "Run Notebook"}
              </button>
            </div>

            {/* DASHBOARD STATS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mt-6 sm:mt-8 text-xs">
              <StatCard
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    className="w-6 h-6"
                  >
                    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.656l-6.828-6.828a4 4 0 010-5.656z" />
                  </svg>
                }
                title="Model Health"
                main="Overfitting Risk"
                badge="High"
                badgeColor="bg-red-100 text-red-600"
                sub="Gap 21.2%"
              />
              <StatCard
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    className="w-6 h-6"
                  >
                    <path d="M5 2a1 1 0 011-1h2a1 1 0 011 1v2h2V2a1 1 0 011-1h2a1 1 0 011 1v2h1.5a.5.5 0 01.5.5V7h-15V4.5a.5.5 0 01.5-.5H5V2zm-3 6h16v10H2V8zm4 2a1 1 0 000 2h8a1 1 0 100-2H6z" />
                  </svg>
                }
                title="Training Epochs"
                main="200"
                badge="Intense"
                badgeColor="bg-yellow-100 text-yellow-700"
                sub="Batch 32"
              />
              <StatCard
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 10 10"
                    className="w-6 h-6"
                  >
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-12.25a.75.75 0 00-1.5 0v4a.75.75 0 00.356.638l2.5 1.5a.75.75 0 10.748-1.296L10.75 9.28V5.75z" />
                  </svg>
                }
                title="Last Run"
                main="2 minutes ago"
                badge="Live"
                badgeColor="bg-green-100 text-green-700"
                sub="Pipeline v1.3"
              />
              <StatCard
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    className="w-6 h-6"
                  >
                    <path d="M4 4a2 2 0 012-2h8a2 2 0 012 2v1H4V4zm-1 3h14v2H3V7zm0 4h14v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3z" />
                  </svg>
                }
                title="Data Volume"
                main="60k rows"
                badge="Clean"
                badgeColor="bg-emerald-100 text-emerald-700"
                sub="24 features"
              />
            </div>

            {/* EDITOR SECTIONS */}
            <div className="mt-6 sm:mt-8">
              {Object.keys(currentTemplates).map((sectionKey) => {
                const isCollapsed = collapsedSections[sectionKey] ?? false;

                return (
                  <div key={sectionKey} className="mb-8 sm:mb-10">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="font-semibold text-base sm:text-lg text-slate-700 capitalize">
                        {sectionKey.replace("-", " ")}
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedSections((prev) => ({
                            ...prev,
                            [sectionKey]: !prev[sectionKey],
                          }))
                        }
                        className="text-xs sm:text-sm text-sky-600 hover:underline"
                      >
                        {isCollapsed ? "Show code" : "Hide code"}
                      </button>
                    </div>

                    {!isCollapsed && (
                      <div className="bg-sky-50 border border-sky-100 rounded-xl p-3 sm:p-4 shadow-sm overflow-hidden">
                        <div className="min-w-0 overflow-x-auto">
                          <Editor
                            height="260px"
                            defaultLanguage="python"
                            theme="vs-light"
                            value={
                              content[sectionKey] || currentTemplates[sectionKey]
                            }
                            onMount={(editor, monaco) =>
                              handleEditorMount(editor, monaco, sectionKey)
                            }
                            options={{
                              fontSize: 13,
                              automaticLayout: true,
                              wordWrap: "on",
                              minimap: { enabled: false },
                              scrollbar: { vertical: "auto" },
                              lineNumbers: "on",
                              renderLineHighlight: "none",
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT — AI ASSISTANT + MODEL OUTPUT */}
        <div className="w-full lg:w-2/5 mt-2 lg:mt-0 flex flex-col gap-4 sm:gap-6">
          {/* AI Assistant (always visible) */}
          <div className="bg-white rounded-2xl shadow-sm border p-4 sm:p-6 lg:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-3 sm:mb-4">
              AI Assistant
            </h2>

            {/* Model selector */}
            <div className="mb-3">
              <label className="block text-sm font-medium text-[#334155] mb-1">
                Select Model:
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full p-2 border border-[#E2E8F0] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/60"
              >
                {availableModels.length > 0 ? (
                  availableModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))
                ) : (
                  <option value="">Loading models...</option>
                )}
              </select>
            </div>

            {/* Input box */}
            <textarea
              className="w-full p-2 border border-[#E2E8F0] rounded focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/60 text-sm"
              rows="3"
              value={chatbox}
              onChange={(e) => setChatbox(e.target.value)}
              placeholder="Ask the assistant about your code, training, or results..."
            />

            {/* Controls */}
            <div className="flex justify-between items-center mt-3">
              <div className="flex space-x-2">
                <button
                  onClick={handleChatbox}
                  className="bg-[#0EA5E9] hover:bg-[#0284C7] text-white px-4 py-1.5 rounded font-medium text-sm transition"
                >
                  {geminiLoading ? "Sending..." : "Send"}
                </button>
                <button
                  onClick={resetChat}
                  className="bg-gray-200 hover:bg-gray-300 text-sm px-3 py-1.5 rounded text-gray-700 transition"
                >
                  Reset
                </button>
              </div>
              {chatboxStatus && (
                <span className="text-xs text-[#475569]">{chatboxStatus}</span>
              )}
            </div>

            {/* Chat history */}
            <div className="max-h-64 overflow-y-auto mt-3 text-sm">
              {[...chatHistory].reverse().map((msg, idx) => (
                <div key={idx} className="my-2">
                  <strong
                    className={
                      msg.role === "user" ? "text-[#0EA5E9]" : "text-[#22C55E]"
                    }
                  >
                    {msg.role === "user" ? "You" : "AI"}:
                  </strong>
                  <div className="mt-1 text-[#0F172A]">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Model Output */}
          <div className="bg-white rounded-2xl shadow-sm border p-4 sm:p-6 lg:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-3 sm:mb-4">
              Model Output
            </h2>

            {codeOutput && (
              <pre className="p-3 rounded bg-slate-100 max-h-[300px] sm:max-h-[350px] overflow-auto whitespace-pre-wrap text-xs sm:text-sm">
                {codeOutput}
              </pre>
            )}

            {img && (
              <img
                src={img}
                alt="Visualization"
                className="mt-4 mx-auto w-full max-h-[260px] sm:max-h-[350px] object-contain rounded"
              />
            )}
          </div>
        </div>
      </div>

      <VerticalProgressBar />
      <Footer />
    </div>
  );
};

function StatCard({ icon, title, main, badge, badgeColor, sub }) {
  return (
    <div className="bg-white border rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div className="text-2xl">{icon}</div>
      </div>
      <p className="text-slate-500 text-xs sm:text-sm mt-3 uppercase font-semibold tracking-wide">
        {title}
      </p>
      <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mt-1">
        {main}
      </h3>
      <div className="flex items-center flex-wrap gap-2 mt-2">
        <span
          className={`px-3 py-0.5 text-xs font-medium rounded-full ${badgeColor}`}
        >
          {badge}
        </span>
        <span className="text-slate-500 text-xs">{sub}</span>
      </div>
    </div>
  );
}

export default CodeEditorPage;
