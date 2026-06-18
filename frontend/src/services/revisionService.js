import api from './api';

export const getSheets = () => api.get('/revision-sheets');
export const generateSheet = (data) => api.post('/revision-sheets', data);
export const deleteSheet = (id) => api.delete(`/revision-sheets/${id}`);
