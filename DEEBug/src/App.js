import './App.css';
import AuthoPage from "./AuthoPage.js";
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LoginPage from "./LoginPage.js"; 
import Homepage from "./Homepage.js";

function App() {
    return( 
      <Router>
        <Routes>
          <Route path="/signup" element={<AuthoPage />} />
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/*" element={<Homepage/>} />
        </Routes>
      </Router>
    );
}

export default App;
