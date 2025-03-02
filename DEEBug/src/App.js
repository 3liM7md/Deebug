import './App.css';
import AuthoPage from "./AuthoPage.js";
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LoginPage from "./LoginPage.js"; 
import Homepage from "./Homepage.js";
import NewCodebase from "./components/NewCodebase";
import CodeEditorPage from "./components/CodeEditorPage";
import ViewCodebase from "./components/ViewCodebase";
import PasswordResetRequest from './PasswordResetRequest.js';
import NewPassword from './NewPassword.js';

function App() {
    return( 
      <Router>
        <Routes>
          <Route path="/signup" element={<AuthoPage />} />
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/reset-password-request" element={<PasswordResetRequest />} />
          <Route path="/reset-password" element={<NewPassword />} />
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
