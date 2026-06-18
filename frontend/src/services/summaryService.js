import api from './api';

export const getSummaries = () => api.get('/summaries');
export const generateSummary = (data) => api.post('/summaries', data);
export const deleteSummary = (id) => api.delete(`/summaries/${id}`);
