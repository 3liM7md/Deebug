import './App.css';
import React from 'react';
import Footer from './components/Footer';
import Header from './components/Header';

function App() {
  return (
    <div>
    <Header/>
      {FileUpload()}
    <Footer/>
    </div>
  );
}

function FileUpload() {
  return (
    <div>
      <input
        type="file"
        accept=".py,.json,.csv"
        multiple
      />
    <Footer/>
    </div>
  );
}

export default App;
