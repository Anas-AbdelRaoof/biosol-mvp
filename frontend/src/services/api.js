import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const uploadCsvFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const getSyntheticFiles = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/synthetic-files`);
  return response.data;
};

export const loadSyntheticFile = async (filename) => {
  const response = await axios.post(`${API_BASE_URL}/api/load-synthetic`, { filename });
  return response.data;
};

export const getFileInfo = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/overview/info`);
  return response.data;
};

export const getFileNd = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/overview/nd`);
  return response.data;
};

export const cleanColumn = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/api/cleaning/clean`, payload);
  return response.data;
};

export const filterGenes = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/api/cleaning/filter`, payload);
  return response.data;
};

export const transformColumn = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/api/cleaning/transform`, payload);
  return response.data;
};

export const getBoxPlot = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/viz/boxplot`);
  return response.data;
};

export const getHeatmap = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/api/viz/heatmap`, payload);
  return response.data;
};

export const getPca = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/api/viz/pca`, payload);
  return response.data;
};

export const runDeg = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/api/analysis/deg`, payload);
  return response.data;
};

export const runVolcano = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/api/analysis/volcano`, payload);
  return response.data;
};
