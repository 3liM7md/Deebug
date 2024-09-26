import { useState } from "react";
import LineChart from "./LineChart.js";
import { chartData } from "./ChartConfig.js";
import { CategoryScale } from "chart.js";
import Chart from "chart.js/auto";
import './App.css';
import React from 'react';
import Footer from './components/Footer';
import Header from './components/Header';

function App() {
  const [data, setData] = useState(chartData);

  return (
    <div className="App">
    <Header/>
      <LineChart chartData={chartData} />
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
    </div>
  );
}

export default App;