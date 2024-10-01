import React, { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import './fileUpload.css'

const genAI = new GoogleGenerativeAI('AIzaSyARcVyGFh_KJ9BONJDKSqT8aapC0anBe-Q') //personal API key should be replaced with product owners
const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

const FileUpload = () => {
  const [fileContent, setFileContent] = useState("");
  const [geminiOutput, setGeminiOutput] = useState("")
  
  // Function to handle the file input change event
  const handleFileChange = async(event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();

      // When the file is read, set the content to the state
      reader.onload = async(e) => {
        setFileContent(e.target.result);

        const geminiResponse = await model.generateContent(
          `what's wrong with this python code? \n ${e.target.result}`
        ).then(geminiResponse => setGeminiOutput(geminiResponse.response.text()));
      };
      reader.readAsText(file); // Read the file
    }
  };

  //Testing functionality, since we don't currently have a database to save to. 
  //Just downloads file to local machine after button press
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

  return (
    <div>
      <h2>Upload a File</h2>
      <input type="file" accept=".py,.json,.csv" onChange={handleFileChange} />
      <h3>File Content:</h3>
      <pre>{fileContent}</pre>
      <h3>Gemeni Output:</h3>
      <pre>{geminiOutput}</pre> 
      {geminiOutput && (
        <button onClick={writeToTextFile}>Download Result</button> // Button to download the geminiOutput as txt file
      )}
    </div>
  );
};
export default FileUpload;