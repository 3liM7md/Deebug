import { apiClient } from './api';

class FileService {
  async listFiles(prefix = '') {
    const response = await apiClient.get(`/api/storage/list?prefix=${prefix}`);
    return response.data;
  }

  async getFile(fileName) {
    const response = await apiClient.get(`/api/storage/file?name=${fileName}`);
    return response.data;
  }

  async uploadFile(content, fileName) {
    const response = await apiClient.post('/api/storage/upload', {
      content,
      fileName
    });
    return response.data;
  }
}

export default new FileService(); 