import React, { useState } from "react";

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

      reader.read(file); // Read the file as text
    }
  };

  return (
    <p>Todo</p>
  );
};

export default FileUpload;
