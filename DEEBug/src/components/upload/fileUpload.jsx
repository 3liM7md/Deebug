import React, { useState, useEffect, useRef } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import python from 'highlight.js/lib/languages/python';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json'
import { GoogleGenerativeAI } from "@google/generative-ai";
import axios from 'axios';
import LoadingAnimation from '../spinner'
import './fileUpload.css';

// Register the languages
hljs.registerLanguage('python', python);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);

const genAI = new GoogleGenerativeAI('AIzaSyD0Sa4Si92uMp2vGUy4A0kDwKr--9t6mWw')
const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

const FileUpload = () => 
{
  // Function to handle the file input change event
  const [fileContent, setFileContent] = useState('');
  const [fileType, setFileType] = useState('');
  const [key, setKey] = useState(0); // Add a key to force re-render
  const [geminiOutput, setGeminiOutput] = useState("")
  const [accuracyResults, setAccuracyResults] = useState(""); 
  const [loading, setLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false);
  const codeRef = useRef(null);
  const editableCodeRef = useRef(null);
  const [isTraining, setIsTraining] = useState(false);

  // Handle file change
  const handleFileChange = async (event) => 
  {
    const file = event.target.files[0];
    if (file) 
    {
      const reader = new FileReader();
      reader.onload = async(e) => 
      {
          setFileContent(e.target.result); // Set the file content to state
          setKey((prevKey) => prevKey + 1); // Force a re-render by updating key
          setLoading(true)
        
        //Feeds the inputted file to gemini with the following prompt
        try{
        const geminiResponse = await model.generateContent(
          `Provide a fix to this deep learning model:\n ${e.target.result} The following examples are corrected models
          <EXAMPLE>${(await axios.post('http://localhost:5000/convert_test_file',{FileID:'ann'})).data.content}</EXAMPLE>
          <EXAMPLE>${(await axios.post('http://localhost:5000/convert_test_file',{FileID:'FNN'})).data.content}</EXAMPLE>
          <EXAMPLE>${(await axios.post('http://localhost:5000/convert_test_file',{FileID:'rnn'})).data.content}</EXAMPLE>`
          )
          const geminiText = geminiResponse.response.text();
          setGeminiOutput(geminiText)
          await uploadGemini(geminiText, file.name);
          setLoading(false)
        }catch(error) {
        console.error("error retriving gemini response")
        setLoading(false)
        };
      }
      reader.readAsText(file);
      // Determine the file type for syntax highlighting
      const extension = file.name.split('.').pop().toLowerCase();
      setFileType(getFileType(extension));
    }
  };

  // Uploads gemini's output to
  const uploadGemini = async (geminiText, accuracytext) => 
  {
    try
    {
      const accuracyTest = await axios.post('http://localhost:5000/calculate_accuracy',{
        accuracy_text: accuracytext,
        gemini_text: geminiText
      })
      const finalAccuracy = accuracyTest.data.accuracy_percentage
      setAccuracyResults(finalAccuracy);
      const response = await axios.post('http://localhost:5000/upload',{
        gemini_text: geminiText,
        accuracy_text: finalAccuracy
      });
    }catch(error) 
    {
      console.log(accuracyResults)
      console.error("error uploading gemini output")
    }
  }

  //Downloads gemini output to local machine as a txt file after button press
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

  // Helper function to determine file type based on extension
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

  // Handle edit toggle
  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (isEditing) {
      setFileContent(editableCodeRef.current.innerText);
      setKey((prevKey) => prevKey + 1);
    }
  };

  // Training and generating TensorFlow logs
  const handleTrainAndLog = async () => {
    setIsTraining(true);
    try {
      await axios.post('http://localhost:5000/train_with_logging');

      // Download the generated log
      const logResponse = await axios.get('http://localhost:5000/download_log/training_log.csv', {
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
    finally 
    {
      setIsTraining(false);
    }
  };

  useEffect(() => {
    if (fileContent && fileType && codeRef.current && !isEditing) {
      hljs.highlightElement(codeRef.current); // Highlight the code block after render
    }
    if (fileContent && fileType && editableCodeRef.current && isEditing) {
      hljs.highlightElement(editableCodeRef.current);
    }
  }, [fileContent, fileType, key, isEditing]);

  return (
    <div className="file-upload-container">
      <h2 className="file-upload-title">Upload a File</h2>
      <input
        type="file"
        accept=".py,.js,.jsx,.css,.csv,.json,.txt"
        onChange={handleFileChange}
        className="file-upload-input"
      />
  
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
          <LoadingAnimation />
        ) : (
          <div>
            {geminiOutput && (
              <>
                <button
                  className="geminiDownloadButton"
                  onClick={writeToTextFile}
                >
                  Download Gemini Result
                </button>
                <div className="accuracy-results-container">
                  <h3 className="accuracy-results-title">Accuracy Results:</h3>
                  <pre className="accuracy-results-pre">{accuracyResults}</pre>
                </div>
              </>
            )}
          </div>
        )}
        
        {/* Conditionally render Train Model & Download Logs button only after file upload */}
        {fileContent && (
          <button onClick={handleTrainAndLog} className="train-log-button" disabled={isTraining}>
            {isTraining ? <LoadingAnimation /> : 'Train Model & Download Logs'}
          </button>
        )}
      </div>
    </div>
  );
};  
export default FileUpload;