import api from './api';

export const getQuizzes = () => api.get('/quizzes');
export const generateQuiz = (data) => api.post('/quizzes', data);
export const getQuiz = (id) => api.get(`/quizzes/${id}`);
export const submitQuiz = (id, data) => api.post(`/quizzes/${id}/submit`, data);
export const deleteQuiz = (id) => api.delete(`/quizzes/${id}`);
