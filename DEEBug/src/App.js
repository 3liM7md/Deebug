import './App.css';
import AuthoPage from "./AuthoPage.js";
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LoginPage from "./LoginPage.js"; 
import Homepage from "./Homepage.js";
import NewCodebase from "./components/NewCodebase";
import CodeEditorPage from "./components/CodeEditorPage";
import ViewCodebase from "./components/ViewCodebase";

function App() {
    return( 
      <Router>
        <Routes>
          <Route path="/signup" element={<AuthoPage />} />
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/*" element={<Homepage/>} />
          <Route path="/codebase/new" element={<NewCodebase />} />
          <Route path="/codebase/new/:section" element={<CodeEditorPage />} />
          <Route path="/codebase/edit/:codebaseId/:section" element={<CodeEditorPage/>} />
          <Route path="/codebase/view/:id" element={<ViewCodebase />} />
        </Routes>
      </Router>
    );
}

export default App;
