import React, { useState, useEffect, useRef } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import python from 'highlight.js/lib/languages/python';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import { GoogleGenerativeAI } from "@google/generative-ai";
import axios from 'axios';
import LoadingAnimation from '../spinner';
import { Folder, File } from 'lucide-react';
import './fileUpload.css';

// Register the languages
hljs.registerLanguage('python', python);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);

const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

const FileUpload = () => {
  const [fileContent, setFileContent] = useState('');
  const [fileType, setFileType] = useState('');
  const [key, setKey] = useState(0);
  const [geminiOutput, setGeminiOutput] = useState("");
  const [accuracyResults, setAccuracyResults] = useState("");
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showFileDialog, setShowFileDialog] = useState(false);
  const [bucketFiles, setBucketFiles] = useState([]);
  const [currentPath, setCurrentPath] = useState('');
  const [currentFileName, setCurrentFileName] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [pythonOutput, setPythonOutput] = useState('');
  const [executingPython, setExecutingPython] = useState(false);
  const [textFeedback, setTextFeedback] = useState('');
  const codeRef = useRef(null);
  const geminiCodeRef = useRef(null);
  const editableCodeRef = useRef(null);
  const [pyodideReady, setPyodideReady] = useState(false);
  const pyodideInstance = useRef(null);
  const [isTraining, setIsTraining] = useState(false);

  // Pyodide initialization for running python code
  useEffect(() => {
    const loadPyodide = async () => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
      script.async = true;
      script.onload = async () => {
        pyodideInstance.current = await window.loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/'
        });
        setPyodideReady(true);
      };
      document.body.appendChild(script);
    };
    loadPyodide();
  }, []);


  useEffect(() => {
    if (showFileDialog) {
      fetchBucketFiles(currentPath);
    }
  }, [showFileDialog, currentPath]);

  const fetchBucketFiles = async (path) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/storage/list?prefix=${path}`);
      setBucketFiles(response.data.files || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bucket files:', error);
      setLoading(false);
    }
  };

  const handleFileSelect = async (fileName) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/storage/file?name=${fileName}`);
      const { content, fileType } = response.data;

      setFileContent(content);
      setFileType(getFileType(fileType));
      setCurrentFileName(fileName);
      setKey((prevKey) => prevKey + 1);
      setShowFileDialog(false);
      setLoading(false);

      // Process with Gemini after loading the file
      try {
        const [annResponse, fnnResponse, rnnResponse] = await Promise.all([
          axios.post('/api/convert_test_file', { FileID: 'ann' }),
          axios.post('/api/convert_test_file', { FileID: 'FNN' }),
          axios.post('/api/convert_test_file', { FileID: 'rnn' })
        ]);

        const geminiResponse = await model.generateContent(
          `Provide a fix to this deep learning model:\n ${content} The following examples are corrected models
          <EXAMPLE>${annResponse.data.content}</EXAMPLE>
          <EXAMPLE>${fnnResponse.data.content}</EXAMPLE>
          <EXAMPLE>${rnnResponse.data.content}</EXAMPLE>`
        );
        const geminiText = geminiResponse.response.text();
        
        
        await uploadGemini(geminiText, fileName);
      } catch (error) {
        console.error("Error retrieving gemini response:", error);
      }
    } catch (error) {
      console.error('Error retrieving file:', error);
      setLoading(false);
    }
  };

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
          const [annResponse, fnnResponse, rnnResponse] = await Promise.all([
            axios.post('/api/convert_test_file', { FileID: 'ann' }),
            axios.post('/api/convert_test_file', { FileID: 'FNN' }),
            axios.post('/api/convert_test_file', { FileID: 'rnn' })
          ]);

          const geminiResponse = await model.generateContent(
            `Provide a fix to this deep learning model:\n ${e.target.result} The following examples are corrected models
            <EXAMPLE>${annResponse.data.content}</EXAMPLE>
            <EXAMPLE>${fnnResponse.data.content}</EXAMPLE>
            <EXAMPLE>${rnnResponse.data.content}</EXAMPLE>`
          );
          const geminiText = geminiResponse.response.text();
          
          // Separate code and feedback from geminiText
          const codeRegex = /```python\n([\s\S]*?)```/;
          const codeMatch = geminiText.match(codeRegex);
          
          if (codeMatch) {
            const codeOnly = codeMatch[1].trim();
            setGeminiOutput(codeOnly);
            // Extract feedback by removing the code block
            const feedback = geminiText.replace(codeRegex, '').trim();
            setTextFeedback(feedback);
          } else {
            setGeminiOutput(geminiText);
            setTextFeedback('');
          }
          
          await uploadGemini(geminiText, file.name);
          setLoading(false);
        } catch (error) {
          console.error("Error retrieving gemini response:", error);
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
      await axios.post('/api/storage/upload', {
        content: isEditing ? editableCodeRef.current.innerText : fileContent,
        fileName: currentFileName
      });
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

  // Exeucting python code
  const executePythonCode = async (code) => {
    if (!pyodideReady) return;
    setExecutingPython(true);
    setPythonOutput('');
   
    try {
      await pyodideInstance.current.runPythonAsync(`
        import sys
        from io import StringIO
        old_stdout = sys.stdout
        sys.stdout = StringIO()
      `);
      
      await pyodideInstance.current.runPythonAsync(code);
      
      const output = await pyodideInstance.current.runPythonAsync(`
        sys.stdout.getvalue()
      `);
   
      await pyodideInstance.current.runPythonAsync(`
        sys.stdout = old_stdout
      `);
      
      setPythonOutput(output);
    } catch (error) {
      const errorMessage = error.message.split('\n').find(line => 
        line.includes('Error:') || line.includes('Exception:')
      );
      setPythonOutput(errorMessage || 'Error occurred');
    } finally {
      setExecutingPython(false);
    }
   };

  const uploadGemini = async (geminiText, accuracytext) => {
    try {
      const accuracyTest = await axios.post('/api/calculate_accuracy', {
        accuracy_text: accuracytext,
        gemini_text: geminiText
      });
      const finalAccuracy = accuracyTest.data.accuracy_percentage;
      setAccuracyResults(finalAccuracy);
      await axios.post('/api/upload', {
        gemini_text: geminiText,
        accuracy_text: finalAccuracy
      });
    } catch (error) {
      console.error("Error uploading gemini output:", error);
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
      await axios.post('/api/train_with_logging');

      // Download the generated log
      const logResponse = await axios.get('/api/download_log/training_log.csv', {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([logResponse.data]));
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

  useEffect(() => {
    if (fileContent && fileType) {
      if (codeRef.current && !isEditing) {
        hljs.highlightElement(codeRef.current);
      }
      if (editableCodeRef.current && isEditing) {
        hljs.highlightElement(editableCodeRef.current);
      }
      if (geminiCodeRef.current) {
        hljs.highlightElement(geminiCodeRef.current);
      }
    }
  }, [fileContent, fileType, key, isEditing, geminiOutput]);

  return (
    <div className="file-upload-container">
      <h2 className="file-upload-title">Upload or Retrieve a File</h2>
      <div className="button-container">
        <input
          type="file"
          accept=".py,.js,.jsx,.css,.csv,.json,.txt"
          onChange={handleFileChange}
          className="file-upload-input"
        />
        <button
          className="retrieve-button"
          onClick={() => {
            setShowFileDialog(true);
            setCurrentPath('');
          }}
        >
          Browse Cloud Files
        </button>
      </div>

      {showFileDialog && (
        <div className="file-dialog-overlay">
          <div className="file-dialog">
            <h3>Cloud Storage Files</h3>
            {loading ? (
              <LoadingAnimation />
            ) : (
              <div className="file-browser">
                {currentPath && (
                  <div
                    className="file-item"
                    onClick={() => navigateFolder(currentPath.split('/').slice(0, -2).join('/') + '/')}
                  >
                    <Folder className="w-4 h-4 mr-2" />
                    ..
                  </div>
                )}
                {bucketFiles.length === 0 ? (
                  <div className="empty-message">No files found in this location</div>
                ) : (
                  <div className="file-list">
                    {bucketFiles.map((file) => (
                      <div
                        key={file.name}
                        className="file-item"
                        onClick={() => file.isDirectory ?
                          navigateFolder(file.name) :
                          handleFileSelect(file.name)}
                      >
                        {file.isDirectory ? (
                          <Folder className="w-4 h-4 mr-2" />
                        ) : (
                          <File className="w-4 h-4 mr-2" />
                        )}
                        {file.name.split('/').pop()}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <button
              className="close-dialog"
              onClick={() => setShowFileDialog(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {fileContent && (
        <div key={key}>
          <div className="code-comparison-container">
            {/* Original Code Panel */}
            <div className="code-panel">
              <h3 className="code-panel-title">Original Code:</h3>
              <div className="button-group">
                <button onClick={handleEditToggle} className="edit-toggle-button">
                  {isEditing ? 'View Code' : 'Edit Code'}
                </button>
                <button onClick={handleUploadToCloud} className="upload-button">
                  Upload to Cloud
                </button>
                {uploadStatus && (
                  <span className={`upload-status ${uploadStatus.includes('Error') ? 'error' : 'success'}`}>
                    {uploadStatus}
                  </span>
                )}
              </div>
              {isEditing ? (
                <pre className="file-content-pre">
                  <code
                    ref={editableCodeRef}
                    className={`${fileType} editable-code`}
                    contentEditable={true}
                    suppressContentEditableWarning={true}
                  >
                    {fileContent}
                  </code>
                </pre>
              ) : (
                <pre className="file-content-pre">
                  <code ref={codeRef} className={fileType}>
                    {fileContent}
                  </code>
                </pre>
              )}
            </div>

            {/* Gemini Output Panel */}
            {geminiOutput && (
              <div className="code-panel">
                <h3 className="code-panel-title">Improved Code:</h3>
                <pre className="file-content-pre">
                  <code ref={geminiCodeRef} className={fileType}>
                    {geminiOutput}
                  </code>
                </pre>
              </div>
            )}
          </div>

          {fileType === 'python' && (
            <button
              onClick={() => executePythonCode(isEditing ? editableCodeRef.current.innerText : fileContent)}
              className="run-button"
              disabled={executingPython}
            >
              {executingPython ? 'Running...' : 'Run Code'}
            </button>
          )}

          {pythonOutput && (
            <div className="python-output">
              <h3>Code Output:</h3>
              <pre>
                <code>{pythonOutput}</code>
              </pre>
            </div>
          )}

          {/* Feedback Section */}
          {textFeedback && (
            <div className="feedback-section">
              <h3>Analysis and Feedback:</h3>
              <div className="feedback-content">
                {textFeedback}
              </div>
            </div>
          )}

          {accuracyResults && (
            <div className="accuracy-results-container">
              <h3 className="accuracy-results-title">Accuracy Results:</h3>
              <pre className="accuracy-results-pre">
                {accuracyResults}
              </pre>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <LoadingAnimation />
      ) : (
        geminiOutput && (
          <button className="geminiDownloadButton" onClick={writeToTextFile}>
            Download Gemini Result
          </button>
        )
      )}
      {fileContent && (
        <button onClick={handleTrainAndLog} className="train-log-button" disabled={isTraining}>
          {isTraining ? <LoadingAnimation /> : 'Train Model & Download Logs'}
        </button>
      )}
    </div>
  );
};

export default FileUpload;