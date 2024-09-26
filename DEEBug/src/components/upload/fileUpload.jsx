import React, { useState } from "react";
import './fileUpload.css'

const FileUpload = () => {
  const [fileContent, setFileContent] = useState("");

  // Function to handle the file input change event
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();

      // When the file is read, set the content to the state
      reader.onload = (e) => {
        setFileContent(e.target.result);
      };

      reader.readAsText(file); // Read the file
    }
  };

  return (
    <div>
      <h2>Upload a File</h2>
      <input type="file" accept="py,.json,.csv" onChange={handleFileChange} />
      <h3>File Content:</h3>
      <pre>{fileContent}</pre>
    </div>
  );
};

export default FileUpload;
