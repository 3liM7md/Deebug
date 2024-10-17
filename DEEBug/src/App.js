import { useState } from "react";
import LineChart from "./LineChart.js";
import { chartData } from "./ChartConfig.js";
import { CategoryScale } from "chart.js";
import Chart from "chart.js/auto";
import './App.css';
import AuthoPage from "./AuthoPage.js";
import React from 'react';
import './App.css';
import Footer from './components/Footer'; 
import Header from './components/Header';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import FileUpload from "./components/upload/fileUpload";
import LoginPage from "./LoginPage.js"; 
var loginCheck;
export function setLoginCheck(bool) {
  loginCheck = bool;
}
function App() {
  const [data, setData] = useState(chartData);
  if (loginCheck == null) {
    return (
      <Router>
        {/* <Header /> */}
        <Routes>
          <Route path="/" element={<Navigate to="/signup" />} />
          <Route path="/signup" element={<AuthoPage />} />
          <Route path="/login" element={<LoginPage />} />
          
          {/* Add the route for footer */}
          {/* <Route path="/footer" element={<Footer />} /> */}
          {/* Add more routes as needed */}
        </Routes>
        {/* <Footer /> */}
      </Router>
    );
  }
  else{

  return (
    <Router>
      <Header />
      <Routes>
        {/* <Route path="/" element={<Navigate to="/signup" />} /> */}
        {/* <Route path="/signup" element={<AuthoPage />} />
        <Route path="/login" element={<LoginPage />} /> */}
        <Route path="/upload" element={<div><FileUpload /></div>} />
        <Route path="/visual" element={<div><LineChart chartData={data} /></div>} />
        {/* Add the route for footer */}
        <Route path="/footer" element={<Footer />} />
        {/* Add more routes as needed */}
      </Routes>
      <Footer />
    </Router>
  );
}
}

export default App;
