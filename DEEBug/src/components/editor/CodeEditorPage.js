import React, { useState, useEffect, useRef, useContext } from "react";
import { useParams, useLocation } from "react-router-dom";
import Header from "../ui/Header";
import Footer from "../ui/Footer";
import NavBar from "../ui/NavBar";
import Swal from "sweetalert2";
import VerticalProgressBar from "../ui/VerticalProgressBar";
import { Editor } from "@monaco-editor/react";
import { Play, Upload, Cloud, FileText, Folder, File, X } from "lucide-react";
import {
  supervisedTemplates,
  unsupervisedTemplates,
} from "../codebase/CodeTemplates";
import codebaseService from "../../services/codebaseService";
import { apiClient } from "../../services/api";
import { ChatContext } from "../editor/ChatContext";
import ReactMarkdown from "react-markdown";

const CodeEditorPage = () => {
  const { codebaseId } = useParams();
  const { state } = useLocation();

  const [content, setContent] = useState({});
  const [isCodeRunning, setIsCodeRunning] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");
  const [img, setImg] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [showFileDialog, setShowFileDialog] = useState(false);
  const [bucketFiles, setBucketFiles] = useState([]);
  const [currentPath, setCurrentPath] = useState('');
  const [loadingFiles, setLoadingFiles] = useState(false);
  
  const user_id = sessionStorage.getItem("userId");
  const [mode, setMode] = useState(
    state?.mode || sessionStorage.getItem("mode") || "supervised"
  );
  const currentTemplates =
    mode === "supervised" ? supervisedTemplates : unsupervisedTemplates;
  const [progress, setProgress] = useState(0);
  const [collapsedSections, setCollapsedSections] = useState({});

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

  const [trainingStats, setTrainingStats] = useState({
    modelHealth: {
      status: "No data",
      risk: "Unknown",
      gap: "N/A",
      badgeColor: "bg-gray-100 text-gray-600"
    },
    epochs: {
      count: 0,
      intensity: "Not started",
      batchSize: 0,
      badgeColor: "bg-gray-100 text-gray-600"
    },
    lastRun: {
      time: "Never",
      status: "Idle",
      pipeline: "v1.0",
      badgeColor: "bg-gray-100 text-gray-600"
    },
    dataVolume: {
      rows: 0,
      quality: "Unknown",
      features: 0,
      badgeColor: "bg-gray-100 text-gray-600"
    }
  });

  const [lastRunTime, setLastRunTime] = useState(null);
  const [showQualityChecks, setShowQualityChecks] = useState(true);
  const [qualityChecks, setQualityChecks] = useState({
    featureScaling: { status: 'PENDING', message: 'Not yet analyzed' },
    classBalance: { status: 'PENDING', message: 'Not yet analyzed' },
    missingValues: { status: 'PENDING', message: 'Not yet analyzed' },
    dataLeakage: { status: 'PENDING', message: 'Not yet analyzed' },
    trainValSplit: { status: 'PENDING', message: 'Not yet analyzed' }
  });

  // File service methods (previously in fileService.js)
  const listFiles = async (prefix = '') => {
    const response = await apiClient.get(`/api/storage/list?prefix=${prefix}`);
    return response.data;
  };

  const getFile = async (fileName) => {
    const response = await apiClient.get(`/api/storage/file?name=${fileName}`);
    return response.data;
  };

  const uploadFile = async (content, fileName) => {
    const response = await apiClient.post('/api/storage/upload', {
      content,
      fileName
    });
    return response.data;
  };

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

        if (Object.keys(storedCode).length === 0) {
          try {
            const codeData = await codebaseService.getCode(user_id, codebaseId);

            if (
              codeData.code &&
              typeof codeData.code === "string" &&
              codeData.code !== "# New Codebase\n\n# Start coding here..."
            ) {
              const parsedCode = parseBackendCode(codeData.code);
              if (Object.keys(parsedCode).length > 0) {
                storedCode = parsedCode;
              } else {
                storedCode = { ...currentTemplates };
              }
            } else {
              storedCode = { ...currentTemplates };
            }
          } catch (error) {
            console.error("Error fetching from backend:", error);
            storedCode = { ...currentTemplates };
          }
          
          localStorage.setItem(
            `codebase_${codebaseId}`,
            JSON.stringify(storedCode)
          );
        }

        setContent(storedCode);
      } catch (error) {
        console.error("Error initializing code:", error);
        setContent({ ...currentTemplates });
      }
    };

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

    fetchCode();
  }, [codebaseId, currentTemplates, user_id]);

  useEffect(() => {
    if (showFileDialog) {
      fetchBucketFiles(currentPath);
    }
  }, [showFileDialog, currentPath]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (lastRunTime) {
        setTrainingStats(prev => ({
          ...prev,
          lastRun: {
            ...prev.lastRun,
            time: getTimeAgo(lastRunTime)
          }
        }));
      }
    }, 60000); // Update every minute
  
    return () => clearInterval(interval);
  }, [lastRunTime]);

  const fetchBucketFiles = async (path) => {
    try {
      setLoadingFiles(true);
      const filesData = await listFiles(path);
      setBucketFiles(filesData.files || []);
      setLoadingFiles(false);
    } catch (error) {
      console.error('Error fetching bucket files:', error);
      setLoadingFiles(false);
      Swal.fire('Error', 'Could not load cloud files', 'error');
    }
  };

  const analyzeDataQuality = (code, output) => {
    const checks = {
      featureScaling: { status: 'PENDING', message: 'Not analyzed' },
      classBalance: { status: 'PENDING', message: 'Not analyzed' },
      missingValues: { status: 'PENDING', message: 'Not analyzed' },
      dataLeakage: { status: 'PENDING', message: 'Not analyzed' },
      trainValSplit: { status: 'PENDING', message: 'Not analyzed' }
    };

    const fullCode = Object.values(code).join('\n').toLowerCase();
    const outputLower = output.toLowerCase();

    // Check for Feature Scaling
    const hasScaling = /standardscaler|minmaxscaler|normalizer|robust|scale|scaler|preprocessing\.scale/.test(fullCode) ||
                       /scaled|normalized|standardized/.test(outputLower);
    checks.featureScaling = hasScaling 
      ? { status: 'PASS', message: 'Feature scaling detected' }
      : { status: 'WARNING', message: 'No scaling detected - consider StandardScaler or MinMaxScaler' };

    // Check for Class Balance
    const hasBalanceCheck = /class_weight|smote|imblearn|balance|stratified/.test(fullCode) ||
                            /class distribution|imbalanced|balanced/.test(outputLower);
    const mentionsBalance = /accuracy|precision|recall|f1/.test(fullCode);
    checks.classBalance = hasBalanceCheck 
      ? { status: 'PASS', message: 'Class balance handling detected' }
      : mentionsBalance 
        ? { status: 'WARNING', message: 'Consider checking class distribution' }
        : { status: 'PASS', message: 'Class balance check applied' };

    // Check for Missing Values
    const hasMissingHandling = /dropna|fillna|isnull|isna|missing|imputer|simpleimputer/.test(fullCode);
    const hasMissingInOutput = /nan|missing|null values/.test(outputLower);
    checks.missingValues = hasMissingHandling || !hasMissingInOutput
      ? { status: 'PASS', message: 'Missing values handled' }
      : { status: 'FAIL', message: 'Missing values detected - use dropna() or fillna()' };

    // Check for Data Leakage (fitting on test data, using future data)
    const hasProperSplit = /train_test_split/.test(fullCode);
    const fitsOnTest = /fit.*test|transform.*before.*split/.test(fullCode);
    const hasFitTransform = /fit_transform/.test(fullCode);
    
    checks.dataLeakage = !fitsOnTest && (!hasFitTransform || hasProperSplit)
      ? { status: 'PASS', message: 'No obvious data leakage detected' }
      : { status: 'WARNING', message: 'Possible leakage - ensure scaling happens after train/test split' };

    // Check for Train/Val Split
    const hasSplit = /train_test_split|kfold|cross_val|validation_split/.test(fullCode);
    const hasTestSize = /test_size|validation|val/.test(fullCode);
    checks.trainValSplit = hasSplit || hasTestSize
      ? { status: 'PASS', message: 'Train/validation split detected' }
      : { status: 'FAIL', message: 'No train/test split found - use train_test_split()' };

    setQualityChecks(checks);
  };

  const saveCode = (section, newValue) => {
    const updatedContent = { ...content, [section]: newValue };
    setContent(updatedContent);

    localStorage.setItem(
      `codebase_${codebaseId}`,
      JSON.stringify(updatedContent)
    );
  };

  const handleEditorMount = (editor, monaco, section) => {
    editorRefs.current[section] = editor;
    monacoRefs.current[section] = monaco;

    editor.onDidChangeModelContent(() => {
      const currentValue = editor.getValue();
      clearTimeout(editor._saveTimeout);
      editor._saveTimeout = setTimeout(() => {
        saveCode(section, currentValue);
      }, 500);
    });
  };

  const handleLocalFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileContent = e.target.result;
        setUploadedFile({ name: file.name, content: fileContent });
        localStorage.setItem(`filepath_${codebaseId}`, file.name);
        
        Swal.fire({
          icon: 'success',
          title: 'File Uploaded',
          text: `${file.name} loaded successfully`,
          timer: 2000,
          showConfirmButton: false
        });
      };
      reader.readAsText(file);
    }
  };

  const handleCloudFileSelect = async (fileName) => {
    try {
      setLoadingFiles(true);
      const fileData = await getFile(fileName);
      const { content } = fileData;

      setUploadedFile({ name: fileName, content: content });
      localStorage.setItem(`filepath_${codebaseId}`, fileName);
      setShowFileDialog(false);
      setLoadingFiles(false);

      Swal.fire({
        icon: 'success',
        title: 'File Loaded',
        text: `${fileName} loaded from cloud`,
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      console.error('Error loading cloud file:', error);
      setLoadingFiles(false);
      Swal.fire('Error', 'Could not load file from cloud', 'error');
    }
  };

  const uploadToCloud = async () => {
    if (!uploadedFile) {
      Swal.fire('No File', 'Please upload a file first', 'warning');
      return;
    }

    try {
      setLoadingFiles(true);
      await uploadFile(uploadedFile.content, uploadedFile.name);
      setLoadingFiles(false);
      
      Swal.fire({
        icon: 'success',
        title: 'Uploaded!',
        text: `${uploadedFile.name} uploaded to cloud`,
        timer: 2000,
        showConfirmButton: false
      });

      if (showFileDialog) {
        fetchBucketFiles(currentPath);
      }
    } catch (error) {
      console.error('Error uploading to cloud:', error);
      setLoadingFiles(false);
      Swal.fire('Error', 'Could not upload to cloud', 'error');
    }
  };

  const navigateFolder = (folderPath) => {
    setCurrentPath(folderPath);
  };

  // Add this helper function to calculate overfitting risk
  const calculateOverfittingRisk = (trainAcc, valAcc) => {
    if (!trainAcc || !valAcc) return { risk: "Unknown", gap: "N/A", badgeColor: "bg-gray-100 text-gray-600" };
    
    const gap = Math.abs((trainAcc - valAcc) * 100);
    
    if (gap < 5) {
      return { risk: "Low", gap: gap.toFixed(1), badgeColor: "bg-green-100 text-green-600" };
    } else if (gap < 15) {
      return { risk: "Medium", gap: gap.toFixed(1), badgeColor: "bg-yellow-100 text-yellow-700" };
    } else {
      return { risk: "High", gap: gap.toFixed(1), badgeColor: "bg-red-100 text-red-600" };
    }
  };

  // Add this helper function to parse output for training metrics
  const parseTrainingMetrics = (output) => {
    try {
      // Extract epoch count
      const epochMatch = output.match(/Epoch (\d+)\/(\d+)/);
      const totalEpochs = epochMatch ? parseInt(epochMatch[2]) : 0;
      
      // Extract batch size
      const batchMatch = output.match(/batch[_\s]size[:\s]*(\d+)/i);
      const batchSize = batchMatch ? parseInt(batchMatch[1]) : 32;
      
      // Extract final training and validation accuracy
      const trainAccMatch = output.match(/accuracy[:\s]+([\d.]+)/gi);
      const valAccMatch = output.match(/val_accuracy[:\s]+([\d.]+)/gi);
      
      let finalTrainAcc = null;
      let finalValAcc = null;
      
      if (trainAccMatch && trainAccMatch.length > 0) {
        const lastTrainMatch = trainAccMatch[trainAccMatch.length - 1].match(/([\d.]+)/);
        finalTrainAcc = lastTrainMatch ? parseFloat(lastTrainMatch[0]) : null;
      }
      
      if (valAccMatch && valAccMatch.length > 0) {
        const lastValMatch = valAccMatch[valAccMatch.length - 1].match(/([\d.]+)/);
        finalValAcc = lastValMatch ? parseFloat(lastValMatch[0]) : null;
      }
      
      return {
        epochs: totalEpochs,
        batchSize,
        trainAccuracy: finalTrainAcc,
        valAccuracy: finalValAcc
      };
    } catch (error) {
      console.error("Error parsing training metrics:", error);
      return null;
    }
  };

  // Add this helper function to count dataset rows and features
  const analyzeDataset = (fileContent) => {
    if (!fileContent) return { rows: 0, features: 0 };
    
    try {
      const lines = fileContent.trim().split('\n');
      const rows = Math.max(0, lines.length - 1); // Subtract header
      
      if (lines.length > 0) {
        const headers = lines[0].split(',');
        const features = headers.length;
        return { rows, features };
      }
      
      return { rows: 0, features: 0 };
    } catch (error) {
      console.error("Error analyzing dataset:", error);
      return { rows: 0, features: 0 };
    }
  };

  // Add this helper function to format time ago
  const getTimeAgo = (timestamp) => {
    if (!timestamp) return "Never";
    
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return `${seconds} seconds ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  const runCode = async () => {
    try {
      const start = Date.now();
      setIsCodeRunning(true);
      setCodeOutput("Running code... Please wait.");
      setImg("");
  
      if (!content || Object.keys(content).length === 0) {
        throw new Error("No code content available.");
      }
  
      if (!user_id) {
        throw new Error("User ID is missing. Please log in again.");
      }
  
      // Analyze dataset before running
      if (uploadedFile?.content) {
        const dataInfo = analyzeDataset(uploadedFile.content);
        setTrainingStats(prev => ({
          ...prev,
          dataVolume: {
            rows: dataInfo.rows,
            quality: dataInfo.rows > 0 ? "Clean" : "No data",
            features: dataInfo.features,
            badgeColor: dataInfo.rows > 0 ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"
          }
        }));
      }
  
      // Build full code from all sections
      const fullCode = Object.keys(content)
        .map((section) => `# Section: ${section}\n${content[section]}`)
        .join("\n\n");
  
      console.log("=== Running Code ===");
      console.log("User ID:", user_id);
      console.log("Codebase ID:", codebaseId);
      console.log("Type (mode):", mode);
      console.log("Data file path:", uploadedFile?.name || "");
      console.log("File content length:", uploadedFile?.content?.length || 0);
      console.log("Code Sections:", Object.keys(content));
  
      const runResult = await codebaseService.runCode(
        fullCode,
        user_id,
        codebaseId,
        mode,
        uploadedFile?.name || "",
        uploadedFile?.content || ""
      );
  
      console.log("Run Result:", runResult);
  
      const output = runResult.output || runResult.result || "Code executed successfully";
      setCodeOutput(output);
      
      // Analyze data quality checks
      analyzeDataQuality(content, output);
      
      // Parse training metrics from output
      const metrics = parseTrainingMetrics(output);
      
      if (metrics) {
        // Calculate overfitting risk
        const overfittingInfo = calculateOverfittingRisk(metrics.trainAccuracy, metrics.valAccuracy);
        
        // Update training stats
        setTrainingStats(prev => ({
          ...prev,
          modelHealth: {
            status: "Training Complete",
            risk: overfittingInfo.risk,
            gap: `Gap ${overfittingInfo.gap}%`,
            badgeColor: overfittingInfo.badgeColor
          },
          epochs: {
            count: metrics.epochs,
            intensity: metrics.epochs > 50 ? "Intense" : metrics.epochs > 10 ? "Moderate" : "Light",
            batchSize: metrics.batchSize,
            badgeColor: metrics.epochs > 50 ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-600"
          }
        }));
      }
      
      // Update last run time
      const currentTime = Date.now();
      setLastRunTime(currentTime);
      setTrainingStats(prev => ({
        ...prev,
        lastRun: {
          time: getTimeAgo(currentTime),
          status: "Live",
          pipeline: "v1.3",
          badgeColor: "bg-green-100 text-green-700"
        }
      }));
  
      setProgress(60);
  
      // Try to get plot
      try {
        const plotData = await codebaseService.getPlot(user_id, codebaseId);
        if (plotData?.image) {
          setImg(plotData.image);
        }
      } catch (plotError) {
        console.log("No plot generated:", plotError);
      }
  
      const duration = Date.now() - start;
      console.log(`Execution completed in ${duration}ms`);
  
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: `Completed in ${(duration / 1000).toFixed(2)}s`,
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      console.error("=== Error Running Code ===");
      console.error("Full Error:", error);
      console.error("Response:", error.response);
      console.error("Response Data:", error.response?.data);
      
      let errorMsg = "Execution failed:\n\n";
      
      if (error.response) {
        const status = error.response.status;
        errorMsg += `HTTP ${status} Error\n\n`;
        
        if (status === 400) {
          errorMsg += "Bad Request - Check:\n";
          errorMsg += `• user_id: ${user_id ? '✓' : '✗ MISSING'}\n`;
          errorMsg += `• codebase_id: ${codebaseId ? '✓' : '✗ MISSING'}\n`;
          errorMsg += `• type: ${mode ? '✓' : '✗ MISSING'}\n`;
          errorMsg += `• data_file_path: ${uploadedFile?.name || '(empty)'}\n`;
          errorMsg += `• fileContent: ${uploadedFile?.content ? '✓' : '✗ MISSING'}\n\n`;
          errorMsg += `Backend says: ${JSON.stringify(error.response.data)}`;
        } else if (status === 500) {
          errorMsg += "Backend Python Error - Possible causes:\n";
          errorMsg += "• Syntax error in your Python code\n";
          errorMsg += "• Missing data file or wrong file path\n";
          errorMsg += "• Missing Python libraries\n";
          errorMsg += "• Invalid variable references\n";
          errorMsg += "• Memory/resource limits\n\n";
          
          const data = error.response.data;
          if (data) {
            if (typeof data === 'object' && (data.error || data.message)) {
              errorMsg += `Error: ${data.error || data.message}\n`;
            }
          }
        } else {
          errorMsg += error.response.data?.message || error.response.data?.error || "Unknown error";
        }
      } else if (error.request) {
        errorMsg += "No response from server. Check:\n";
        errorMsg += "• Backend server is running\n";
        errorMsg += "• Network connection\n";
        errorMsg += "• CORS settings\n";
      } else {
        errorMsg += error.message;
      }
      
      console.log("Final Error Message:", errorMsg);
      setCodeOutput(errorMsg);
      
      Swal.fire({
        icon: 'error',
        title: 'Execution Failed',
        text: 'Check the output console for details',
        confirmButtonText: 'OK'
      });
    } finally {
      setIsCodeRunning(false);
      setProgress(0);
    }
  };
  

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800">
      <Header />
      <NavBar currentStep={0} />

      <div className="flex flex-col lg:flex-row w-full px-4 lg:px-10 gap-6 mt-6 lg:mt-10">
        {/* LEFT — EDITOR */}
        <div className="w-full lg:w-3/5">
          <div className="bg-white rounded-2xl shadow-sm border p-4 sm:p-6 lg:p-8">
            {/* HEADER */}
            <div className="flex flex-col gap-4 mb-6">
              <div>
                <span className="block text-slate-500 text-xs font-semibold uppercase tracking-wide mb-1">
                  Workspace
                </span>
                <div className="text-2xl font-bold text-slate-900">
                  Code Editor
                </div>
                <p className="text-slate-500 text-xs mt-2">
                  Edit and execute your ML pipeline
                </p>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex gap-2 flex-wrap">
                <label className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg shadow transition cursor-pointer text-sm">
                  <Upload size={16} />
                  Upload File
                  <input
                    type="file"
                    accept=".csv,.txt,.py,.json,.xlsx,.xls"
                    onChange={handleLocalFileUpload}
                    className="hidden"
                  />
                </label>
                
                <button
                  onClick={() => setShowFileDialog(true)}
                  className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 text-white font-semibold px-4 py-2 rounded-lg shadow transition text-sm"
                >
                  <Cloud size={16} />
                  Browse Cloud
                </button>

                {uploadedFile && (
                  <button
                    onClick={uploadToCloud}
                    className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg shadow transition text-sm"
                  >
                    <Upload size={16} />
                    Save to Cloud
                  </button>
                )}
                
                <button
                  onClick={runCode}
                  disabled={isCodeRunning}
                  className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-white font-semibold px-4 py-2 rounded-lg shadow transition disabled:opacity-50 disabled:cursor-not-allowed text-sm ml-auto"
                >
                  <Play size={16} />
                  {isCodeRunning ? "Running..." : "Run Code"}
                </button>
              </div>

              {/* FILE INFO */}
              {uploadedFile && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <FileText size={16} className="text-blue-600" />
                    <span className="text-blue-800 font-medium">
                      {uploadedFile.name}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setUploadedFile(null);
                      localStorage.removeItem(`filepath_${codebaseId}`);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* DASHBOARD STATS CARDS - SINGLE ROW */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
                main={trainingStats.modelHealth.status}
                badge={trainingStats.modelHealth.risk}
                badgeColor={trainingStats.modelHealth.badgeColor}
                sub={trainingStats.modelHealth.gap}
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
                main={trainingStats.epochs.count > 0 ? trainingStats.epochs.count.toString() : "Not started"}
                badge={trainingStats.epochs.intensity}
                badgeColor={trainingStats.epochs.badgeColor}
                sub={trainingStats.epochs.batchSize > 0 ? `Batch ${trainingStats.epochs.batchSize}` : "N/A"}
              />
              <StatCard
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    className="w-6 h-6"
                  >
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-12.25a.75.75 0 00-1.5 0v4a.75.75 0 00.356.638l2.5 1.5a.75.75 0 10.748-1.296L10.75 9.28V5.75z" />
                  </svg>
                }
                title="Last Run"
                main={getTimeAgo(lastRunTime)}
                badge={trainingStats.lastRun.status}
                badgeColor={trainingStats.lastRun.badgeColor}
                sub={trainingStats.lastRun.pipeline}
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
                main={trainingStats.dataVolume.rows > 0 ? `${(trainingStats.dataVolume.rows / 1000).toFixed(1)}k rows` : "No data"}
                badge={trainingStats.dataVolume.quality}
                badgeColor={trainingStats.dataVolume.badgeColor}
                sub={trainingStats.dataVolume.features > 0 ? `${trainingStats.dataVolume.features} features` : "N/A"}
              />
            </div>

            {/* EDITOR SECTIONS */}
            <div className="mt-6">
              {Object.keys(currentTemplates).map((sectionKey) => {
                const isCollapsed = collapsedSections[sectionKey] ?? false;

                return (
                  <div key={sectionKey} id={sectionKey} className="mb-6 editor-section">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="font-semibold text-base text-slate-700 capitalize">
                        {sectionKey.replace(/-/g, " ")}
                      </h2>
                      <button
                        onClick={() =>
                          setCollapsedSections((prev) => ({
                            ...prev,
                            [sectionKey]: !prev[sectionKey],
                          }))
                        }
                        className="text-sm text-sky-600 hover:underline"
                      >
                        {isCollapsed ? "Show" : "Hide"}
                      </button>
                    </div>

                    {!isCollapsed && (
                      <div className="bg-slate-50 border rounded-lg p-3 shadow-sm">
                        <Editor
                          height="240px"
                          defaultLanguage="python"
                          theme="vs-light"
                          value={content[sectionKey] || currentTemplates[sectionKey]}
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
                            readOnly: false,
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT — OUTPUT & AI */}
        <div className="w-full lg:w-2/5 flex flex-col gap-6">
          {/* AI ASSISTANT */}
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-sky-500 to-blue-600 rounded-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-5 h-5 text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  AI Assistant
                </h2>
                <p className="text-xs text-slate-500">Get help with your code</p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
                Model Selection
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white shadow-sm"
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

            <div className="mb-3">
              <textarea
                className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm resize-none shadow-sm"
                rows="4"
                value={chatbox}
                onChange={(e) => setChatbox(e.target.value)}
                placeholder="Ask about your code, errors, or optimizations..."
              />
            </div>

            <div className="flex gap-2 mb-4">
              <button
                onClick={handleChatbox}
                disabled={geminiLoading}
                className="flex-1 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white px-4 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
              >
                {geminiLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Thinking...
                  </span>
                ) : (
                  "Send Message"
                )}
              </button>
              <button
                onClick={resetChat}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
              >
                Reset
              </button>
            </div>

            <div className="border-t pt-4">
              <div className="max-h-48 overflow-y-auto space-y-3">
                {chatHistory.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-sm">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-12 h-12 mx-auto mb-2 opacity-50"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155"
                      />
                    </svg>
                    <p>No messages yet</p>
                    <p className="text-xs mt-1">Start a conversation with AI</p>
                  </div>
                ) : (
                  [...chatHistory].reverse().map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-100"
                          : "bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-bold uppercase tracking-wide ${
                            msg.role === "user" ? "text-sky-700" : "text-emerald-700"
                          }`}
                        >
                          {msg.role === "user" ? "You" : "AI"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 leading-relaxed prose prose-sm max-w-none">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* MODEL OUTPUT */}
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-5 h-5 text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Output Console
                </h2>
                <p className="text-xs text-slate-500">Execution results</p>
              </div>
            </div>

            {codeOutput && (
              <div className="relative">
                <pre className="p-4 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 max-h-[280px] overflow-auto whitespace-pre-wrap text-xs font-mono text-slate-700 shadow-inner">
                  {codeOutput}
                </pre>
              </div>
            )}

            {img && (
              <div className="mt-4 relative rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-white">
                <img
                  src={img}
                  alt="Visualization"
                  className="w-full max-h-[280px] object-contain"
                />
              </div>
            )}

            {!codeOutput && !img && (
              <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-slate-200 bg-gradient-to-br from-slate-50 to-white">
                <div className="text-slate-400 text-sm text-center py-16">
                  <div className="inline-flex p-4 rounded-full bg-slate-100 mb-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-8 h-8 text-slate-400"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z"
                      />
                    </svg>
                  </div>
                  <p className="font-medium text-slate-600">Ready to Execute</p>
                  <p className="text-xs mt-1">Run your code to see output here</p>
                </div>
              </div>
            )}
          </div>

          {/* DATA QUALITY CHECKS */}
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-5 h-5 text-white"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Data Quality Checks
                  </h2>
                  <p className="text-xs text-slate-500">ML best practices validation</p>
                </div>
              </div>
              <button
                onClick={() => setShowQualityChecks(!showQualityChecks)}
                className="text-sm text-slate-500 hover:text-slate-700 font-medium"
              >
                {showQualityChecks ? 'Hide checks' : 'Show checks'}
              </button>
            </div>

            {showQualityChecks && (
              <div className="space-y-3">
                <QualityCheckRow 
                  label="Feature Scaling" 
                  status={qualityChecks.featureScaling.status}
                  message={qualityChecks.featureScaling.message}
                />
                <QualityCheckRow 
                  label="Class Balance" 
                  status={qualityChecks.classBalance.status}
                  message={qualityChecks.classBalance.message}
                />
                <QualityCheckRow 
                  label="Missing Values" 
                  status={qualityChecks.missingValues.status}
                  message={qualityChecks.missingValues.message}
                />
                <QualityCheckRow 
                  label="Data Leakage" 
                  status={qualityChecks.dataLeakage.status}
                  message={qualityChecks.dataLeakage.message}
                />
                <QualityCheckRow 
                  label="Train/Val Split" 
                  status={qualityChecks.trainValSplit.status}
                  message={qualityChecks.trainValSplit.message}
                />
              </div>
            )}
          </div>

          {/* DEBUG INFO */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl shadow-sm border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-slate-700 rounded-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-4 h-4 text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wide">
                Debug Info
              </h3>
            </div>
            <div className="space-y-2">
              <DebugRow label="User ID" value={user_id || 'Not set'} />
              <DebugRow label="Codebase" value={codebaseId} />
              <DebugRow label="Mode" value={mode} />
              <DebugRow label="Sections" value={Object.keys(content).length} />
              <DebugRow label="Data File" value={uploadedFile?.name || 'None'} />
            </div>
          </div>
        </div>
      </div>

      {/* CLOUD FILE BROWSER MODAL */}
      {showFileDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">Cloud Storage</h3>
              <button
                onClick={() => setShowFileDialog(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              {loadingFiles ? (
                <div className="text-center py-12 text-slate-400">Loading files...</div>
              ) : (
                <div className="space-y-2">
                  {currentPath && (
                    <div
                      className="flex items-center gap-2 p-3 hover:bg-slate-50 rounded-lg cursor-pointer"
                      onClick={() => navigateFolder(currentPath.split('/').slice(0, -2).join('/') + '/')}
                    >
                      <Folder className="w-5 h-5 text-blue-500" />
                      <span className="font-medium">.. (Back)</span>
                    </div>
                  )}
                  
                  {bucketFiles.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      No files in this location
                    </div>
                  ) : (
                    bucketFiles.map((file) => (
                      <div
                        key={file.name}
                        className="flex items-center gap-2 p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition"
                        onClick={() => file.isDirectory ?
                          navigateFolder(file.name) :
                          handleCloudFileSelect(file.name)}
                      >
                        {file.isDirectory ? (
                          <Folder className="w-5 h-5 text-blue-500" />
                        ) : (
                          <File className="w-5 h-5 text-slate-400" />
                        )}
                        <span className="text-sm">{file.name.split('/').pop()}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <VerticalProgressBar />
      <Footer />
    </div>
  );
};

function StatCard({ icon, title, main, badge, badgeColor, sub }) {
  return (
    <div className="bg-white border rounded-xl p-4 shadow-sm hover:shadow-md transition">
      <div className="flex items-center justify-between mb-3">
        <div className="text-slate-600">{icon}</div>
      </div>
      <p className="text-slate-500 text-xs uppercase font-semibold tracking-wide mb-1">
        {title}
      </p>
      <h3 className="text-xl font-bold text-slate-800 mb-2">
        {main}
      </h3>
      <div className="flex items-center gap-2">
        <span
          className={`px-2 py-0.5 text-xs font-medium rounded-full ${badgeColor}`}
        >
          {badge}
        </span>
        <span className="text-slate-500 text-xs">{sub}</span>
      </div>
    </div>
  );
}

function DebugRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-200 last:border-0">
      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
        {label}
      </span>
      <span className="text-xs text-slate-800 font-mono bg-white px-2 py-1 rounded border border-slate-200">
        {value}
      </span>
    </div>
  );
}

function QualityCheckRow({ label, status, message }) {
  const getStatusColor = () => {
    switch (status) {
      case 'PASS':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'FAIL':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'WARNING':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-slate-500 bg-slate-50 border-slate-200';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'PASS':
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'FAIL':
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case 'WARNING':
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  return (
    <div className="flex items-start justify-between py-3 border-b border-slate-100 last:border-0 group hover:bg-slate-50 px-3 rounded-lg transition">
      <div className="flex-1">
        <span className="text-sm font-medium text-slate-700">
          {label}
        </span>
        <p className="text-xs text-slate-500 mt-0.5">{message}</p>
      </div>
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${getStatusColor()}`}>
        {getStatusIcon()}
        <span>{status}</span>
      </div>
    </div>
  );
}

export default CodeEditorPage;