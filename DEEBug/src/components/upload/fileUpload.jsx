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
  const [storedFiles, setStoredFiles] = useState([]);
  const codeRef = useRef(null);
  const editableCodeRef = useRef(null);

  // Fetch stored files on component mount
  useEffect(() => {
    const fetchStoredFiles = async () => {
      try {
        const response = await axios.get('/api/upload/list');
        setStoredFiles(response.data.files);
      } catch (error) {
        console.error('Error fetching stored files:', error);
      }
    };
    fetchStoredFiles();
  }, []);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async(e) => {
        setFileContent(e.target.result);
        setKey((prevKey) => prevKey + 1);
        setLoading(true);

        try {
          const geminiResponse = await model.generateContent(
            `Provide a fix to this deep learning model:\n ${e.target.result} The following examples are corrected models
            <EXAMPLE>${(await axios.post('http://localhost:5000/convert_test_file',{FileID:'ann'})).data.content}</EXAMPLE>
            <EXAMPLE>${(await axios.post('http://localhost:5000/convert_test_file',{FileID:'FNN'})).data.content}</EXAMPLE>
            <EXAMPLE>${(await axios.post('http://localhost:5000/convert_test_file',{FileID:'rnn'})).data.content}</EXAMPLE>`
          );
          const geminiText = geminiResponse.response.text();
          setGeminiOutput(geminiText);
          await uploadGemini(geminiText, file.name);
          setLoading(false);
        } catch(error) {
          console.error("error retrieving gemini response");
          setLoading(false);
        }
      };
      reader.readAsText(file);
      const extension = file.name.split('.').pop().toLowerCase();
      setFileType(getFileType(extension));
    }
  };

  const handleRetrieveFile = async (fileId) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/upload?id=${fileId}`);
      const { content, fileType } = response.data;

      setFileContent(content);
      setFileType(getFileType(fileType));
      setKey((prevKey) => prevKey + 1);
      setShowFileDialog(false);
      setLoading(false);
    } catch (error) {
      console.error('Error retrieving file:', error);
      setLoading(false);
    }
  };

  const uploadGemini = async (geminiText, accuracytext) => {
    try {
      const accuracyTest = await axios.post('http://localhost:5000/calculate_accuracy', {
        accuracy_text: accuracytext,
        gemini_text: geminiText
      });
      const finalAccuracy = accuracyTest.data.accuracy_percentage;
      setAccuracyResults(finalAccuracy);
      await axios.post('http://localhost:5000/upload', {
        gemini_text: geminiText,
        accuracy_text: finalAccuracy
      });
    } catch(error) {
      console.error("error uploading gemini output");
    }
  };

  const writeToTextFile = () => {
    const blob = new Blob([geminiOutput], {type: "text/plain"});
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

  useEffect(() => {
    if (fileContent && fileType && codeRef.current && !isEditing) {
      hljs.highlightElement(codeRef.current);
    }
    if (fileContent && fileType && editableCodeRef.current && isEditing) {
      hljs.highlightElement(editableCodeRef.current);
    }
  }, [fileContent, fileType, key, isEditing]);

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
          onClick={() => setShowFileDialog(true)}
        >
          Retrieve File
        </button>
      </div>

      {showFileDialog && (
        <div className="file-dialog-overlay">
          <div className="file-dialog">
            <h3>Stored Files</h3>
            <div className="file-list">
              {storedFiles.map((file) => (
                <button
                  key={file.id}
                  className="file-item"
                  onClick={() => handleRetrieveFile(file.id)}
                >
                  {file.name}
                </button>
              ))}
            </div>
            <button
              className="close-dialog"
              onClick={() => setShowFileDialog(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div>
        {fileContent && (
          <div key={key}>
            <h3 className="file-content-title">File Content:</h3>
            <button onClick={handleEditToggle} className="edit-toggle-button">
              {isEditing ? 'View Code' : 'Edit Code'}
            </button>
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
        )}
        {loading ? (
          <LoadingAnimation/>
        ) : (
          <div>
            {geminiOutput && (
              <>
                <button className="geminiDownloadButton" onClick={writeToTextFile}>
                  Download Gemini Result
                </button>
                <div className="accuracy-results-container">
                  <h3 className="accuracy-results-title">Accuracy Results:</h3>
                  <pre className="accuracy-results-pre">
                    {accuracyResults}
                  </pre>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;