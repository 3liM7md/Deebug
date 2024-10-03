import React, { useState, useEffect, useRef } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import python from 'highlight.js/lib/languages/python';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json'
import './fileUpload.css';

// Register the languages
hljs.registerLanguage('python', python);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);

const FileUpload = () => {
  const [fileContent, setFileContent] = useState('');
  const [fileType, setFileType] = useState('');
  const [key, setKey] = useState(0); // Add a key to force re-render
  const codeRef = useRef(null);

  // Handle file change
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFileContent(e.target.result); // Set the file content to state
        setKey((prevKey) => prevKey + 1); // Force a re-render by updating key
      };
      reader.readAsText(file);

      // Determine the file type for syntax highlighting
      const extension = file.name.split('.').pop().toLowerCase();
      setFileType(getFileType(extension));
    }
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

  useEffect(() => {
    if (fileContent && fileType && codeRef.current) {
      hljs.highlightElement(codeRef.current); // Highlight the code block after render
    }
  }, [fileContent, fileType, key]); // Ensure re-render when fileContent, fileType, or key changes

  return (
    <div className="file-upload-container">
      <h2 className="file-upload-title">Upload a File</h2>
      <input
        type="file"
        accept=".py,.js,.jsx,.css,.csv,.json,.txt"
        onChange={handleFileChange}
        className="file-upload-input"
      />
      {fileContent && (
        <div key={key}>
          <h3 className="file-content-title">File Content:</h3>
          <pre className="file-content-pre">
            <code ref={codeRef} className={fileType}>
              {fileContent}
            </code>
          </pre>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
