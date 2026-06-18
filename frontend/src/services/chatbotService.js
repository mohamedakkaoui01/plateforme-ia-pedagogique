import api from './api';

export const getHistory = () => api.get('/chatbot/history');
export const askQuestion = (data) => api.post('/chatbot/ask', data);
