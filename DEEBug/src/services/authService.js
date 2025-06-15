import { API_BASE_URL } from './api';

// Authentication service using fetch (as used in the original pages)
class AuthService {
  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();
    
    if (response.ok) {
      // Store session data
      sessionStorage.setItem("authenticated", "true");
      sessionStorage.setItem("userId", data.userId);
      sessionStorage.setItem("session_token", data.session_token);
    }
    
    return { response, data };
  }

  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();
    return { response, data };
  }

  async requestPasswordReset(email) {
    const response = await fetch(`${API_BASE_URL}/request-password-reset`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    return { response, data };
  }

  async resetPassword(sessionToken, password) {
    const response = await fetch(`${API_BASE_URL}/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ session_token: sessionToken, password }),
    });

    const data = await response.json();
    return { response, data };
  }

  logout() {
    sessionStorage.removeItem("authenticated");
    sessionStorage.removeItem("userId");
    sessionStorage.removeItem("session_token");
  }

  isAuthenticated() {
    return sessionStorage.getItem("authenticated") === "true";
  }

  getUserId() {
    return sessionStorage.getItem("userId");
  }

  getSessionToken() {
    return sessionStorage.getItem("session_token");
  }
}

export default new AuthService(); 