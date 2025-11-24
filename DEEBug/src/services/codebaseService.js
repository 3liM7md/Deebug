import { apiClient } from './api';

class CodebaseService {
  async getUserDetails(userId, sessionToken) {
    const response = await apiClient.get(`/api/get_user_details/${userId}/${sessionToken}`);
    return response.data;
  }

  async getCodebasesForUser(userId, sessionToken) {
    const response = await apiClient.get(`/api/get_codebases_for_user/${userId}/${sessionToken}`);
    return response.data;
  }

  async getCodebase(codebaseId) {
    const response = await apiClient.get(`/api/get_codebase/${codebaseId}`);
    return response.data;
  }

  async addCodebase(codebaseData) {
    const response = await apiClient.post('/api/add_codebase', codebaseData);
    return response.data;
  }

  async deleteCodebase(codebaseId, sessionToken) {
    const response = await apiClient.delete(`/api/delete_codebase/${codebaseId}/${sessionToken}`);
    return response.data;
  }

  async changeCodebaseDetails(formData, codebaseId) {
    const response = await apiClient.post('/api/change_codebase_details', { 
      ...formData, 
      codebase_id: codebaseId 
    });
    return response.data;
  }

  async getCode(userId, codebaseId) {
    const response = await apiClient.get("/api/get_code", {
      params: { user_id: userId, codebase_id: codebaseId },
    });
    return response.data;
  }

  async saveCode(userId, codebaseId, code) {
    const response = await apiClient.post("/api/save_code", {
      user_id: userId,
      codebase_id: codebaseId,
      code: code
    });
    return response.data;
  }

  async runCode(code, userId, codebaseId, type, dataFilePath) {
    // Normalize the data file path
    // Backend expects a string, so we send empty string "" when no file is provided
    let normalizedPath = "";
    
    if (dataFilePath && typeof dataFilePath === 'string' && dataFilePath.trim() !== '') {
      normalizedPath = dataFilePath.trim();
    }

    const requestBody = {
      code,
      user_id: userId,
      codebase_id: codebaseId,
      type,
      data_file_path: normalizedPath  // Send empty string "" when no file
    };

    console.log("🔍 Request body being sent:", requestBody);
    console.log("📊 Data file path value:", normalizedPath);
    console.log("📊 Data file path type:", typeof normalizedPath);

    try {
      const response = await apiClient.post("/api/run_code", requestBody);
      return response.data;
    } catch (error) {
      console.error("❌ runCode API Error:", error);
      console.error("❌ Response data:", error.response?.data);
      console.error("❌ Response status:", error.response?.status);
      throw error;
    }
  }

  async getPlot(userId, codebaseId) {
    const response = await apiClient.get("/api/get_plot", {
      params: { user_id: userId, codebase_id: codebaseId },
    });
    return response.data;
  }

  async getFilepaths() {
    const response = await apiClient.get("/api/get_filepaths");
    return response.data;
  }
}

export default new CodebaseService();