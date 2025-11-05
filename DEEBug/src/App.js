import './styles/App.css';
import AuthoPage from "./pages/AuthoPage.js";
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LoginPage from "./pages/LoginPage.js"; 
import Homepage from "./pages/Homepage.js";
import NewCodebase from "./components/codebase/NewCodebase";
import CodeEditorPage from "./components/editor/CodeEditorPage";
import ViewCodebase from "./components/codebase/ViewCodebase";
import PasswordResetRequest from './pages/PasswordResetRequest.js';
import NewPassword from './pages/NewPassword.js';
import { ChatProvider } from './components/editor/ChatContext.js';
import ProfilePage from "./components/profile/ProfilePage.jsx";

function App() {
    return(
      <ChatProvider>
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
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </Router>
      </ChatProvider>
    );
}

export default App;
