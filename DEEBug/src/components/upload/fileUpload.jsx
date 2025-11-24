// React and core dependencies
import React, { useState, useEffect, useRef } from 'react';

// Syntax highlighting and diff libraries
import hljs from 'highlight.js';
import * as JsDiff from 'diff';
import 'highlight.js/styles/atom-one-dark.css';
import python from 'highlight.js/lib/languages/python';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';

// UI components and icons
import LoadingAnimation from '../ui/spinner';
import { Folder, File, Code, Play, TrendingUp, Clock, Database, AlertTriangle, CheckCircle, Lightbulb, Activity, Shield } from 'lucide-react';

// Services
import fileService from '../../services/fileService';
import mlService from '../../services/mlService';
import { apiClient } from '../../services/api';

// Register syntax highlighting languages
hljs.registerLanguage('python', python);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);

const FileUpload = () => {
  // File and content state
  const [fileContent, setFileContent] = useState('');
  const [fileType, setFileType] = useState('');
  const [key, setKey] = useState(0);

  // AI processing state
  const [geminiOutput, setGeminiOutput] = useState("");
  const [accuracyResults, setAccuracyResults] = useState("");
  const [loading, setLoading] = useState(false);
  const [geminiLoading, setGeminiLoading] = useState(false);

  // Code execution and editing state
  const [isCodeRunning, setIsCodeRunning] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [codeOutputs, setCodeOutputs] = useState({});

  // File management state
  const [showFileDialog, setShowFileDialog] = useState(false);
  const [bucketFiles, setBucketFiles] = useState([]);
  const [currentPath, setCurrentPath] = useState('');
  const [currentFileName, setCurrentFileName] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');

  // Feedback and chat state
  const [textFeedback, setTextFeedback] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const [geminiFeedbackResponse, setGeminiFeedbackResponse] = useState('');
  const [chatMessage, setChatMessage] = useState('');

  // UI state
  const [collapsedSections, setCollapsedSections] = useState({});
  const [isTraining, setIsTraining] = useState(false);

  // Code element refs
  const codeRef = useRef(null);
  const geminiCodeRef = useRef(null);
  const editableCodeRef = useRef(null);

  // Mock analysis data
  const [analysisResults, setAnalysisResults] = useState({
    modelHealth: 'Overfitting Risk',
    healthBadge: 'High',
    healthDetails: 'Gap 21.2%',
    epochs: '200',
    lastRun: '2 minutes ago',
    dataVolume: '60k rows'
  });


  // Handle AI chat submission
  const handleChatSubmit = async () => {
    if (!chatMessage.trim()) return;

    try {
      setGeminiLoading(true);
      // Simulate chat response for now
      setTimeout(() => {
        alert('DEEBug AI: Based on your model architecture, I recommend implementing gradient clipping and experimenting with different optimizers like AdamW with weight decay.');
        setChatMessage('');
        setGeminiLoading(false);
      }, 1000);
    } catch (error) {
      console.error("Error in chat:", error);
      setGeminiLoading(false);
    }
  };

  // Toggle section collapse
  const toggleSection = (sectionKey) => {
    setCollapsedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  useEffect(() => {
    if (showFileDialog) {
      fetchBucketFiles(currentPath);
    }
  }, [showFileDialog, currentPath]);

  const fetchBucketFiles = async (path) => {
    try {
      setLoading(true);
      const filesData = await fileService.listFiles(path);
      setBucketFiles(filesData.files || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bucket files:', error);
      setLoading(false);
    }
  };

  // Process user feedback with AI
  const handleFeedbackSubmit = async () => {
    if (!feedback.trim()) {
      setFeedbackStatus('Please provide your feedback.');
      return;
    }

    try {
      setGeminiLoading(true)
      // Send the feedback to backend for processing
      const response = await apiClient.post('/api/process_feedback', {
        feedback: feedback,
        gemini_output: geminiOutput
      });

      const processedFeedback = response.data.processed_feedback;

      setGeminiFeedbackResponse(processedFeedback);
      setFeedbackStatus('Feedback processed successfully!');
      setFeedback('');
    } catch (error) {
      console.error("Error processing feedback:", error);
      setFeedbackStatus('Error processing feedback. Please try again.');
    } finally {
      setGeminiLoading(false);
    }

    setTimeout(() => setFeedbackStatus(''), 3000);
  };


  // Handle cloud file selection and AI processing
  const handleFileSelect = async (fileName) => {
    try {
      setLoading(true);
      const fileData = await fileService.getFile(fileName);
      const { content, fileType } = fileData;

      setFileContent(content);
      setFileType(getFileType(fileType));
      setCurrentFileName(fileName);
      setKey((prevKey) => prevKey + 1);
      setShowFileDialog(false);
      setLoading(false);

      // Process with backend after loading the file
      try {
        const response = await apiClient.post('/api/process_file', {
          file_content: content
        });

        const { gemini_text, code_only, feedback } = response.data;

        // Set the outputs based on response
        if (code_only) {
          setGeminiOutput(code_only);
          setTextFeedback(feedback);
        } else {
          setGeminiOutput(gemini_text);
          setTextFeedback('');
        }

        await uploadGemini(gemini_text, fileName);
      } catch (error) {
        console.error("Error processing file:", error);
      }
    } catch (error) {
      console.error('Error retrieving file:', error);
      setLoading(false);
    }
  };


  // Handle local file upload and AI processing
  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        setFileContent(e.target.result);
        setCurrentFileName(file.name);
        setKey((prevKey) => prevKey + 1);
        setLoading(true);

        try {
          const response = await apiClient.post('/api/process_file', {
            file_content: e.target.result
          });

          const { gemini_text, code_only, feedback } = response.data;

          // Set the outputs based on response
          if (code_only) {
            setGeminiOutput(code_only);
            setTextFeedback(feedback);
          } else {
            setGeminiOutput(gemini_text);
            setTextFeedback('');
          }

          await uploadGemini(gemini_text, file.name);
          setLoading(false);
        } catch (error) {
          console.error("Error processing file:", error);
          setLoading(false);
        }
      };
      reader.readAsText(file);
      const extension = file.name.split('.').pop().toLowerCase();
      setFileType(getFileType(extension));
    }
  };

  const handleUploadToCloud = async () => {
    if (!fileContent || !currentFileName) {
      setUploadStatus('No file content or filename available');
      return;
    }

    try {
      setLoading(true);
      await fileService.uploadFile(
        isEditing ? editableCodeRef.current.innerText : fileContent,
        currentFileName
      );
      setUploadStatus('File uploaded successfully!');
      setLoading(false);

      // Refresh the file list if the dialog is open
      if (showFileDialog) {
        fetchBucketFiles(currentPath);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadStatus('Error uploading file');
      setLoading(false);
    }

    // Clear the status message after 3 seconds
    setTimeout(() => setUploadStatus(''), 3000);
  };

  const uploadGemini = async (geminiText, accuracytext) => {
    try {
      const accuracyData = await mlService.calculateAccuracy(accuracytext, geminiText);
      const finalAccuracy = accuracyData.accuracy_percentage;
      if (finalAccuracy == null) {
        setAccuracyResults(finalAccuracy);
        await mlService.uploadGeminiOutput(geminiText, 0);
      } else {
        setAccuracyResults(finalAccuracy);
        await mlService.uploadGeminiOutput(geminiText, finalAccuracy);
      }
    } catch (error) {
      console.error("Error uploading gemini output:", error);
    }
  };

  const run_code = async (code, sectionKey) => {
    try {
      // Set code running status to true for the current section
      setIsCodeRunning((prev) => ({ ...prev, [sectionKey]: true }));
      setCodeOutputs((prev) => ({ ...prev, [sectionKey]: "Loading..." }));

      // Run the code and capture the output
      const runResult = await mlService.runCode(code);

      // Set the output for the specific section
      setCodeOutputs((prev) => ({
        ...prev,
        [sectionKey]: runResult.output || "No output received from server",
      }));
    } catch (error) {
      console.error("Error running code:", error);
      setCodeOutputs((prev) => ({ ...prev, [sectionKey]: "Error running the code" }));
    } finally {
      // Set code running status to false for the current section
      setIsCodeRunning((prev) => ({ ...prev, [sectionKey]: false }));
    }
  };


  const writeToTextFile = () => {
    const blob = new Blob([geminiOutput], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "geminiOutput.txt";
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
  };

  // Determine file type for syntax highlighting
  const getFileType = (extension) => {
    switch (extension) {
      case 'py':
        return 'python';
      case 'js':
      case 'jsx':
        return 'javascript';
      case 'css':
        return 'css';
      case 'json':
        return 'json';
      case 'png':
        return 'plaintext';
      case 'csv':
        return 'csv';
      case 'xls':
      case 'xlsx':
        return 'plaintext';
      default:
        return 'plaintext';
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (isEditing) {
      setFileContent(editableCodeRef.current.innerText);
      setKey((prevKey) => prevKey + 1);
    }
  };

  const navigateFolder = (folderPath) => {
    setCurrentPath(folderPath);
  };

  // Training and generating TensorFlow logs
  const handleTrainAndLog = async () => {
    setIsTraining(true);
    try {
      await mlService.trainWithLogging();

      // Download the generated log
      const logData = await mlService.downloadLog('training_log.csv');
      const url = window.URL.createObjectURL(new Blob([logData]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'training_log.csv');
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error('Error during training or log download', error);
    }
    finally {
      setIsTraining(false);
    }
  };

  // Lets us use both highlight.js and js.diff in the improved code section
  // creates a map and then feeds the js.diff results to highlight.js
  const generateDiff = (original, improved) => {
    const diff = JsDiff.diffWords(original, improved);

    return diff.map((part, index) => {
      let style = {};
      let content = part.value;

      if (part.added) {
        style = { backgroundColor: '#98FB98', color: 'grey' };
      } else if (part.removed) {
        style = { backgroundColor: '#A42A04', color: 'grey' };
      } else {
        style = { color: '#C8C8C8' }
      }

      const highlightedContent = hljs.highlight(fileType, content).value;

      return (
        <span key={index} style={style}>
          <span dangerouslySetInnerHTML={{ __html: highlightedContent }} />
        </span>
      );
    });
  };



  useEffect(() => {
    if (fileContent && fileType) {
      if (codeRef.current && !isEditing) {
        hljs.highlightElement(codeRef.current);
      }
      if (editableCodeRef.current && isEditing) {
        hljs.highlightElement(editableCodeRef.current);
      }
    }
  }, [fileContent, fileType, key, isEditing, geminiOutput]);

  return (
    <div style={{
      fontFamily: "'Manrope', 'Inter', 'Segoe UI', sans-serif",
      background: 'linear-gradient(180deg, #F6F8FA 0%, #ECEFF3 80%)',
      minHeight: '100vh',
      color: '#45546D',
      lineHeight: 1.6,
      fontSize: '16px'
    }}>
      {/* Page Header */}
      <header style={{
        background: '#FFFFFF',
        borderBottom: '1px solid rgba(18, 41, 65, 0.08)',
        padding: '22px 28px',
        marginBottom: '18px',
        boxShadow: '0 12px 28px rgba(18, 41, 65, 0.12)',
        position: 'sticky',
        top: 0,
        zIndex: 30
      }}>
        <div style={{
          maxWidth: '1260px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          color: '#122941'
        }}>
          <div>
            <div style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.01em' }}>
              DEEBug - Gemini AI Debugging
            </div>
            <div style={{ fontSize: '15px', color: '#45546D', opacity: 0.75, fontWeight: 500 }}>
              Upload code, analyze with AI, and get intelligent debugging suggestions
            </div>
          </div>
        </div>
      </header>

      <div style={{
        maxWidth: '1260px',
        margin: '0 auto',
        padding: '16px 28px 40px',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 2.7fr) minmax(320px, 1fr)',
        gap: '26px'
      }}>
        {/* Main Content */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid rgba(15, 44, 86, 0.05)',
          boxShadow: '0 16px 32px rgba(22, 57, 100, 0.08)',
          overflow: 'hidden'
        }}>
          {/* Overview Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '24px',
            padding: '18px 32px 0',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{
                fontSize: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: 'rgba(18, 41, 65, 0.55)',
                fontWeight: 700
              }}>
                Workspace
              </span>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#163964' }}>
                Code Editor
              </div>
              <p style={{
                fontSize: '14px',
                color: 'rgba(69, 84, 109, 0.78)',
                maxWidth: '560px'
              }}>
                Execute code, inspect diagnostics, and push fixes across the DEEBug pipeline.
              </p>
            </div>

            {/* File Upload Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-end' }}>
              <input
                type="file"
                accept=".csv,.py,.js,.jsx,.css,.json,.txt,.png,.xls,.xlsx"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#19B4B8',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '10px 20px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background 0.2s ease, transform 0.2s ease',
                  boxShadow: '0 8px 18px rgba(25, 180, 184, 0.25)'
                }}
              >
                <File size={16} />
                Upload File
              </label>

              <button
                onClick={() => {
                  setShowFileDialog(true);
                  setCurrentPath('');
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#0EB2D5',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '10px 20px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background 0.2s ease',
                  boxShadow: '0 6px 16px rgba(14, 178, 213, 0.28)'
                }}
              >
                <Folder size={16} />
                Browse Cloud Files
              </button>
            </div>
          </div>

          {/* Summary Grid */}
          {fileContent && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '18px',
              padding: '22px 32px 12px',
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '16px',
              border: '1px solid rgba(18, 41, 65, 0.06)',
              margin: '32px'
            }}>
              <SummaryCard
                icon={<TrendingUp size={20} />}
                title="Model Health"
                value={analysisResults.modelHealth}
                badge={analysisResults.healthBadge}
                details={analysisResults.healthDetails}
                badgeColor="#F36B2A"
              />
              <SummaryCard
                icon={<Activity size={20} />}
                title="Training Epochs"
                value={analysisResults.epochs}
                badge="Intense"
                details="Batch 32"
                badgeColor="#F59E0B"
              />
              <SummaryCard
                icon={<Clock size={20} />}
                title="Last Run"
                value={analysisResults.lastRun}
                badge="Live"
                details="Pipeline v1.3"
                badgeColor="#3EB655"
              />
              <SummaryCard
                icon={<Database size={20} />}
                title="Data Volume"
                value={analysisResults.dataVolume}
                badge="Clean"
                details="24 features"
                badgeColor="#3EB655"
              />
            </div>
          )}

          {/* File Content Sections */}
          {fileContent && (
            <div style={{ padding: '28px 32px 32px' }}>
              {/* Original Code Section */}
              <CodeSection
                number="1"
                title="Original Code"
                code={fileContent}
                fileType={fileType}
                isCollapsed={collapsedSections['original']}
                onToggle={() => toggleSection('original')}
                isEditing={isEditing}
                onEditToggle={handleEditToggle}
                editableCodeRef={editableCodeRef}
                codeRef={codeRef}
                onRunCode={() => run_code(fileContent, "original")}
                isRunning={isCodeRunning["original"]}
                output={codeOutputs["original"]}
                onUpload={handleUploadToCloud}
                uploadStatus={uploadStatus}
              />

              {/* Improved Code Section */}
              {geminiOutput && (
                <CodeSection
                  number="2"
                  title="AI Improved Code"
                  code={geminiOutput}
                  originalCode={fileContent}
                  fileType={fileType}
                  isCollapsed={collapsedSections['improved']}
                  onToggle={() => toggleSection('improved')}
                  showDiff={true}
                  onRunCode={() => run_code(geminiOutput, "improved")}
                  isRunning={isCodeRunning["improved"]}
                  output={codeOutputs["improved"]}
                  geminiCodeRef={geminiCodeRef}
                  generateDiff={generateDiff}
                />
              )}

              {/* Analysis Section */}
              {textFeedback && (
                <div style={{
                  marginBottom: '24px',
                  border: '1px solid #DFE6F0',
                  borderLeft: '6px solid #0EB2D5',
                  borderRadius: '12px',
                  padding: '24px 26px',
                  background: '#FFFFFF',
                  boxShadow: '0 12px 24px rgba(22, 57, 100, 0.06)'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '18px'
                  }}>
                    <div style={{
                      background: 'rgba(14, 165, 233, 0.18)',
                      color: '#0EB2D5',
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      fontWeight: 700
                    }}>
                      3
                    </div>
                    <h3 style={{
                      fontSize: '19px',
                      fontWeight: 700,
                      color: '#163964'
                    }}>
                      AI Analysis & Feedback
                    </h3>
                  </div>
                  <div style={{
                    background: '#E4F7FB',
                    border: '1px solid #BAE6FD',
                    borderRadius: '12px',
                    padding: '20px',
                    fontFamily: "'Fira Code', 'Menlo', monospace",
                    fontSize: '14px',
                    lineHeight: 1.45,
                    color: '#0F172A'
                  }}>
                    {textFeedback}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          position: 'sticky',
          top: '128px',
          height: 'fit-content'
        }}>
          {/* Chat Widget */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #DFE6F0',
            boxShadow: '0 12px 24px rgba(22, 57, 100, 0.06)',
            overflow: 'hidden'
          }}>
            <div style={{
              background: 'linear-gradient(140deg, #0EB2D5 0%, rgba(35, 178, 109, 0.85) 55%, rgba(243, 107, 42, 0.9) 100%)',
              color: '#FFFFFF',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontWeight: 600
            }}>
              <Code size={20} />
              Ask me to DEEBug
            </div>
            <div style={{ padding: '20px' }}>
              <textarea
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="My model is still showing overfitting issues. What specific techniques should I try next?"
                rows="3"
                style={{
                  background: '#F7FAFC',
                  border: '1px solid #DFE6F0',
                  borderRadius: '10px',
                  padding: '12px',
                  width: '100%',
                  marginBottom: '15px',
                  fontSize: '15px',
                  color: '#334155',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
              <button
                onClick={handleChatSubmit}
                disabled={geminiLoading}
                style={{
                  background: '#0EA5E9',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '10px 18px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: 600,
                  transition: 'background 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                {geminiLoading ? <LoadingAnimation /> : <Play size={16} />}
                {geminiLoading ? 'Sending...' : 'Send'}
              </button>
            </div>
          </div>

          {/* Diagnostics Panel */}
          <DiagnosticsPanel
            accuracyResults={accuracyResults}
            geminiOutput={geminiOutput}
            fileContent={fileContent}
          />
        </div>
      </div>

      {/* File Dialog */}
      {showFileDialog && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '24px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)'
          }}>
            <h3 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: 700, color: '#163964' }}>
              Cloud Storage Files
            </h3>
            {loading ? (
              <LoadingAnimation />
            ) : (
              <div>
                {currentPath && (
                  <div
                    onClick={() => navigateFolder(currentPath.split('/').slice(0, -2).join('/') + '/')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease',
                      marginBottom: '8px'
                    }}
                  >
                    <Folder size={16} />
                    ..
                  </div>
                )}
                {bucketFiles.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#94A3B8', padding: '40px' }}>
                    No files found in this location
                  </div>
                ) : (
                  bucketFiles.map((file) => (
                    <div
                      key={file.name}
                      onClick={() => file.isDirectory ? navigateFolder(file.name) : handleFileSelect(file.name)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        marginBottom: '4px'
                      }}
                      onMouseOver={(e) => e.target.style.background = '#F1F5F9'}
                      onMouseOut={(e) => e.target.style.background = 'transparent'}
                    >
                      {file.isDirectory ? <Folder size={16} /> : <File size={16} />}
                      {file.name.split('/').pop()}
                    </div>
                  ))
                )}
              </div>
            )}
            <button
              onClick={() => setShowFileDialog(false)}
              style={{
                marginTop: '20px',
                background: '#0EA5E9',
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Feedback Section */}
      {geminiOutput && (
        <div style={{
          maxWidth: '1260px',
          margin: '0 auto',
          padding: '0 28px 40px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #DFE6F0',
            boxShadow: '0 12px 24px rgba(22, 57, 100, 0.06)',
            padding: '24px'
          }}>
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#163964', marginBottom: '16px' }}>
              Provide Feedback
            </h4>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Type your feedback here..."
              rows="5"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #DFE6F0',
                borderRadius: '8px',
                fontSize: '15px',
                fontFamily: 'inherit',
                marginBottom: '16px',
                resize: 'vertical'
              }}
            />
            <button
              onClick={handleFeedbackSubmit}
              disabled={geminiLoading}
              style={{
                background: '#0EA5E9',
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {geminiLoading ? <LoadingAnimation /> : 'Submit Feedback'}
            </button>
            {feedbackStatus && (
              <div style={{ marginTop: '12px', color: '#0EA5E9', fontSize: '14px' }}>
                {feedbackStatus}
              </div>
            )}
          </div>

          {geminiFeedbackResponse && (
            <div style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #DFE6F0',
              boxShadow: '0 12px 24px rgba(22, 57, 100, 0.06)',
              padding: '24px',
              marginTop: '20px'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#163964', marginBottom: '16px' }}>
                Improved Output Based on Feedback:
              </h3>
              <pre style={{
                background: '#F7FAFC',
                padding: '16px',
                borderRadius: '8px',
                overflow: 'auto',
                fontSize: '14px',
                lineHeight: 1.5
              }}>
                {geminiFeedbackResponse}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      {(geminiOutput || fileContent) && (
        <div style={{
          maxWidth: '1260px',
          margin: '0 auto',
          padding: '0 28px 40px',
          display: 'flex',
          gap: '16px',
          justifyContent: 'center'
        }}>
          {loading ? (
            <LoadingAnimation />
          ) : (
            geminiOutput && (
              <button
                onClick={writeToTextFile}
                style={{
                  background: '#19B4B8',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '15px',
                  boxShadow: '0 6px 16px rgba(25, 180, 184, 0.25)'
                }}
              >
                Download Gemini Result
              </button>
            )
          )}
          {fileContent && (
            <button
              onClick={handleTrainAndLog}
              disabled={isTraining}
              style={{
                background: '#0EA5E9',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '999px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '15px',
                boxShadow: '0 6px 16px rgba(14, 178, 213, 0.25)',
                opacity: isTraining ? 0.6 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {isTraining ? <LoadingAnimation /> : 'Train Model & Download Logs'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Helper Components
const SummaryCard = ({ icon, title, value, badge, details, badgeColor }) => (
  <div style={{
    background: '#FFFFFF',
    border: '1px solid #DFE6F0',
    borderRadius: '12px',
    padding: '18px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: '0 12px 24px rgba(22, 57, 100, 0.06)',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{
      width: '34px',
      height: '34px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#0EB2D5',
      background: 'rgba(14, 178, 213, 0.12)'
    }}>
      {icon}
    </div>
    <h3 style={{
      fontSize: '13px',
      color: 'rgba(18, 41, 65, 0.72)',
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      margin: 0
    }}>
      {title}
    </h3>
    <div style={{
      fontSize: '24px',
      fontWeight: 700,
      color: '#122941'
    }}>
      {value}
    </div>
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontSize: '13px',
      color: '#45546D'
    }}>
      <span style={{
        fontSize: '12px',
        fontWeight: 600,
        padding: '4px 10px',
        borderRadius: '999px',
        background: `${badgeColor}20`,
        color: badgeColor
      }}>
        {badge}
      </span>
      <span style={{ opacity: 0.65 }}>{details}</span>
    </div>
  </div>
);

const CodeSection = ({
  number,
  title,
  code,
  originalCode,
  fileType,
  isCollapsed,
  onToggle,
  isEditing,
  onEditToggle,
  editableCodeRef,
  codeRef,
  geminiCodeRef,
  onRunCode,
  isRunning,
  output,
  onUpload,
  uploadStatus,
  showDiff,
  generateDiff
}) => {
  useEffect(() => {
    if (code && fileType && !showDiff) {
      if (codeRef?.current && !isEditing) {
        hljs.highlightElement(codeRef.current);
      }
      if (editableCodeRef?.current && isEditing) {
        hljs.highlightElement(editableCodeRef.current);
      }
      if (geminiCodeRef?.current && showDiff) {
        hljs.highlightElement(geminiCodeRef.current);
      }
    }
  }, [code, fileType, isEditing, showDiff]);

  return (
    <div style={{
      marginBottom: '24px',
      border: '1px solid #DFE6F0',
      borderLeft: '6px solid #0EB2D5',
      borderRadius: '12px',
      padding: '24px 26px',
      background: '#FFFFFF',
      boxShadow: '0 12px 24px rgba(22, 57, 100, 0.06)',
      transition: 'transform 0.25s ease, box-shadow 0.25s ease'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        marginBottom: '18px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'rgba(14, 165, 233, 0.18)',
            color: '#0EB2D5',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px',
            fontWeight: 700
          }}>
            {number}
          </div>
          <h3 style={{
            fontSize: '19px',
            fontWeight: 700,
            color: '#163964',
            margin: 0
          }}>
            {title}
          </h3>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {onEditToggle && (
            <button
              onClick={onEditToggle}
              style={{
                background: 'none',
                border: '1px solid #0EB2D5',
                color: '#0EB2D5',
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              {isEditing ? 'View Code' : 'Edit Code'}
            </button>
          )}

          {onUpload && (
            <button
              onClick={onUpload}
              style={{
                background: '#19B4B8',
                color: '#FFFFFF',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              Upload to Cloud
            </button>
          )}

          <button
            onClick={onToggle}
            style={{
              background: 'none',
              border: 'none',
              color: '#0EB2D5',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              padding: '6px 12px',
              borderRadius: '6px'
            }}
          >
            <span style={{
              fontSize: '16px',
              transition: 'transform 0.2s ease',
              transform: isCollapsed ? 'rotate(90deg)' : 'rotate(0deg)'
            }}>
              -
            </span>
            {isCollapsed ? 'Show code' : 'Hide code'}
          </button>
        </div>
      </div>

      {uploadStatus && (
        <div style={{
          marginBottom: '12px',
          padding: '8px 12px',
          borderRadius: '6px',
          fontSize: '14px',
          background: uploadStatus.includes('Error') ? '#FEE2E2' : '#DCFCE7',
          color: uploadStatus.includes('Error') ? '#B91C1C' : '#15803D'
        }}>
          {uploadStatus}
        </div>
      )}

      {!isCollapsed && (
        <>
          <div style={{
            background: '#E4F7FB',
            border: '1px solid #BAE6FD',
            borderRadius: '12px',
            padding: '20px',
            fontFamily: "'Fira Code', 'Menlo', 'Ubuntu Mono', monospace",
            fontSize: '14px',
            lineHeight: 1.45,
            overflowX: 'auto',
            color: '#0F172A'
          }}>
            {isEditing ? (
              <pre style={{ margin: 0 }}>
                <code
                  ref={editableCodeRef}
                  className={`${fileType} editable-code`}
                  contentEditable={true}
                  suppressContentEditableWarning={true}
                  style={{ display: 'block' }}
                >
                  {code}
                </code>
              </pre>
            ) : showDiff ? (
              <pre style={{ margin: 0 }}>
                <code ref={geminiCodeRef} className={fileType} style={{ display: 'block' }}>
                  {generateDiff(originalCode, code)}
                </code>
              </pre>
            ) : (
              <pre style={{ margin: 0 }}>
                <code ref={codeRef} className={fileType} style={{ display: 'block' }}>
                  {code}
                </code>
              </pre>
            )}
          </div>

          {fileType === 'python' && onRunCode && (
            <div style={{ marginTop: '16px' }}>
              <button
                onClick={onRunCode}
                disabled={isRunning}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#19B4B8',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '10px 18px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background 0.2s ease, transform 0.2s ease',
                  boxShadow: '0 6px 16px rgba(25, 180, 184, 0.28)',
                  opacity: isRunning ? 0.6 : 1
                }}
              >
                {isRunning ? <LoadingAnimation /> : <Play size={16} />}
                {isRunning ? 'Running...' : 'Run Code'}
              </button>

              {output && (
                <div style={{
                  marginTop: '12px',
                  background: '#0F172A',
                  color: '#E2E8F0',
                  padding: '16px',
                  borderRadius: '8px',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  maxHeight: '300px',
                  overflow: 'auto'
                }}>
                  {output}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

const DiagnosticsPanel = ({ accuracyResults, geminiOutput, fileContent }) => (
  <div style={{
    background: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #DFE6F0',
    boxShadow: '0 10px 22px rgba(15, 23, 42, 0.06)'
  }}>
    <div style={{
      padding: '18px 24px',
      borderBottom: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontWeight: 600,
      color: '#0F172A'
    }}>
      <Activity size={18} color="#0EA5E9" />
      Diagnostics
    </div>

    {geminiOutput && fileContent && (
      <div style={{
        margin: '18px 24px',
        padding: '20px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '16px',
        borderLeft: '4px solid #F36B2A',
        background: '#FFFFFF',
        color: '#163964'
      }}>
        <AlertTriangle size={20} color="#F36B2A" style={{ marginTop: '2px', flexShrink: 0 }} />
        <div>
          <strong>Analysis Complete</strong><br />
          Code has been processed and improved suggestions are available. Review the differences and accuracy metrics.
        </div>
      </div>
    )}

    <div style={{
      margin: '24px',
      height: '200px',
      background: '#FFFFFF',
      border: '1px solid #DFE6F0',
      borderRadius: '12px',
      boxShadow: '0 12px 24px rgba(22, 57, 100, 0.06)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#94A3B8',
      fontStyle: 'italic'
    }}>
      {accuracyResults ? `Accuracy: ${accuracyResults}%` : 'Analysis visualization will appear here'}
    </div>

    <div style={{
      borderTop: '1px solid #E2E8F0',
      color: '#0EA5E9'
    }}>
      <div style={{
        padding: '18px 24px',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontWeight: 600,
        color: '#0EA5E9'
      }}>
        <Lightbulb size={18} />
        Suggestions
      </div>

      <div style={{ padding: '0 24px 24px' }}>
        <SuggestionItem
          number="1"
          title="Add Regularization & Dropout"
          description="Reintroduce L2 penalties and dropout layers to constrain the dense stack and improve generalization."
        />
        <SuggestionItem
          number="2"
          title="Restore Early Stopping"
          description="Use EarlyStopping and ReduceLROnPlateau callbacks to halt training once validation metrics plateau."
        />
        <SuggestionItem
          number="3"
          title="Increase Data Diversity"
          description="Expand the dataset or apply augmentation to reduce memorization and boost validation performance."
        />
      </div>
    </div>

    {/* Data Quality Checks */}
    <div style={{
      background: '#FFFFFF',
      borderRadius: '16px',
      border: '1px solid #DFE6F0',
      marginTop: '20px'
    }}>
      <div style={{
        padding: '18px 24px',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontWeight: 600,
        color: '#163964'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Shield size={18} />
          Data Quality Checks
        </div>
      </div>
      <div>
        <ValidationItem label="Feature Scaling" status="PASS" />
        <ValidationItem label="Class Balance" status="CHECK" />
        <ValidationItem label="Missing Values" status="PASS" />
        <ValidationItem label="Data Leakage" status="PASS" />
        <ValidationItem label="Train/Val Split" status="PASS" />
      </div>
    </div>
  </div>
);

const SuggestionItem = ({ number, title, description }) => (
  <div style={{
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '14px',
    borderRadius: '12px',
    marginBottom: '10px',
    background: '#F5F7FA',
    borderLeft: '4px solid #0EB2D5',
    transition: 'background 0.2s ease, border-color 0.2s ease, transform 0.2s ease'
  }}>
    <div style={{
      background: '#F36B2A',
      color: '#FFFFFF',
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '12px',
      fontWeight: 600,
      flexShrink: 0
    }}>
      {number}
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ color: '#0F172A', fontSize: '15px', fontWeight: 600 }}>
        {title}
      </div>
      <div style={{
        display: 'block',
        marginTop: '6px',
        color: '#475569',
        fontSize: '14px'
      }}>
        {description}
      </div>
    </div>
  </div>
);

const ValidationItem = ({ label, status }) => {
  const getStatusStyle = () => {
    switch (status) {
      case 'PASS':
        return { background: '#DCFCE7', color: '#15803D' };
      case 'CHECK':
        return { background: '#FEF3C7', color: '#B45309' };
      case 'FAIL':
        return { background: '#FEE2E2', color: '#B91C1C' };
      default:
        return { background: '#F1F5F9', color: '#475569' };
    }
  };

  return (
    <div style={{
      padding: '14px 24px',
      borderBottom: '1px solid #F1F5F9',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <span>{label}</span>
      <span style={{
        fontSize: '12px',
        padding: '4px 10px',
        borderRadius: '999px',
        fontWeight: 600,
        ...getStatusStyle()
      }}>
        {status}
      </span>
    </div>
  );
};

export default FileUpload;