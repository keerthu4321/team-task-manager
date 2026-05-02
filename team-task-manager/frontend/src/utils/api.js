import axios from 'axios';

// Projects
export const getProjects = () => axios.get('/projects');
export const getProject = (id) => axios.get(`/projects/${id}`);
export const createProject = (data) => axios.post('/projects', data);
export const updateProject = (id, data) => axios.put(`/projects/${id}`, data);
export const deleteProject = (id) => axios.delete(`/projects/${id}`);
export const addMember = (id, data) => axios.post(`/projects/${id}/members`, data);
export const removeMember = (id, userId) => axios.delete(`/projects/${id}/members/${userId}`);

// Tasks
export const getProjectTasks = (projectId) => axios.get(`/tasks/project/${projectId}`);
export const getDashboard = () => axios.get('/tasks/dashboard');
export const createTask = (data) => axios.post('/tasks', data);
export const updateTask = (id, data) => axios.put(`/tasks/${id}`, data);
export const deleteTask = (id) => axios.delete(`/tasks/${id}`);
