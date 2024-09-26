import React from 'react';
import './App.css';
import Footer from './components/Footer';
import Header from './components/Header';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import FileUpload from "./components/upload/fileUpload";

function App() {
  return (
    <Router>
      <Header />
        <Routes>
          <Route path="/upload" element={<FileUpload />} />
        </Routes>
      <Footer />
    </Router>
  );
}

export default App;
