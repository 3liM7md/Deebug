import React, { useState, useEffect } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import python from 'highlight.js/lib/languages/python';
import javascript from 'highlight.js/lib/languages/javascript';
import css from 'highlight.js/lib/languages/css';
import './fileUpload.css';

// Registers the language
hljs.registerLanguage('python', python);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('css', css);

const FileUpload = () => {
  const [fileContent, setFileContent] = useState("");
  const [fileType, setFileType] = useState("");

  useEffect(() => {
    if (fileContent && fileType) {
      hljs.initHighlightingOnLoad();
    }
  }, [fileContent, fileType]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFileContent(e.target.result);
      };
      //Reads file
      reader.readAsText(file);

      // Set file type based on extension
      const extension = file.name.split('.').pop().toLowerCase();
      setFileType(getFileType(extension));
    }
  };

  // Changes style based on file extension
  const getFileType = (extension) => {
    switch (extension) {
      case 'py': return 'python';
      case 'js':
      case 'jsx':
        return 'javascript';
      case 'css': return 'css';
      default: return 'plaintext';
    }
  };

  return (
    <div className="file-upload-container">
      <h2 className="file-upload-title">Upload a File</h2>
      <input
        type="file"
        accept=".py,.js,.jsx,.css,.csv,.json"
        onChange={handleFileChange}
        className="file-upload-input"
      />
      {fileContent && (
        <div>
          <h3 className="file-content-title">File Content:</h3>
          <pre className="file-content-pre">
            <code className={fileType}>
              {fileContent}
            </code>
          </pre>
        </div>
      )}
    </div>
  );
};

export default FileUpload;