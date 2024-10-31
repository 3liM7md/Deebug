
import { useState } from "react";
import LineChart from "./LineChart.js";
import { chartData } from "./ChartConfig.js";
import { CategoryScale } from "chart.js";
import Chart from "chart.js/auto";
import './App.css';
import React from 'react';
import './App.css';
import Footer from './components/Footer';
import Header from './components/Header';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import FileUpload from "./components/upload/fileUpload";
import Codebase from "./components/Codebase.jsx";
import CodebaseDetails from './components/CodebaseDetails';
function App() {
  const [data, setData] = useState(chartData);
  return(
  <Router>
  <Header />
    <Routes>
      <Route path="/upload" element={<div><FileUpload /></div>} />
      <Route path="/visual" element={<div> <LineChart chartData={data} /></div>} />
      <Route path="/projects" element={<div><Codebase/></div>}/>
      <Route path="/codebase/:codebaseId" element={<CodebaseDetails />} />
    </Routes>
  <Footer />
</Router>
  )
}



export default App;