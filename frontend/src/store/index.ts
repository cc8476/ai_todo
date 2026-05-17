import { create } from 'zustand';
import axios from 'axios';
import type { Project, Task } from '../types';

const API_BASE = '/todo_list_demo/api';

interface AppState {
  projects: Project[];
  tasks: Task[];
  loading: boolean;
  error: string | null;
  
  fetchProjects: (params?: Record<string, unknown>) => Promise<void>;
  fetchTasks: (params?: Record<string, unknown>) => Promise<void>;
  
  createProject: (project: Partial<Project>) => Promise<void>;
  updateProject: (id: string, project: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  
  createTask: (task: Partial<Task>) => Promise<void>;
  updateTask: (id: string, task: Partial<Task>) => Promise<void>;
  updateTaskStatus: (id: string, status: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  projects: [],
  tasks: [],
  loading: false,
  error: null,

  fetchProjects: async (params) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.get(`${API_BASE}/projects`, { params });
      set({ projects: response.data, loading: false });
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  fetchTasks: async (params) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.get(`${API_BASE}/tasks`, { params });
      set({ tasks: response.data, loading: false });
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  createProject: async (project) => {
    try {
      set({ loading: true, error: null });
      await axios.post(`${API_BASE}/projects`, project);
      await get().fetchProjects();
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  updateProject: async (id, project) => {
    try {
      set({ loading: true, error: null });
      await axios.put(`${API_BASE}/projects/${id}`, project);
      await get().fetchProjects();
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  deleteProject: async (id) => {
    try {
      set({ loading: true, error: null });
      await axios.delete(`${API_BASE}/projects/${id}`);
      await get().fetchProjects();
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  createTask: async (task) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.post(`${API_BASE}/tasks`, task);
      const newTask = response.data;
      set((state) => ({
        tasks: [newTask, ...state.tasks],
        loading: false
      }));
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  updateTask: async (id, task) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.put(`${API_BASE}/tasks/${id}`, task);
      const updatedTask = response.data;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        loading: false
      }));
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  updateTaskStatus: async (id, status) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.put(`${API_BASE}/tasks/${id}/status`, { status });
      const updatedTask = response.data;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        loading: false
      }));
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },

  deleteTask: async (id) => {
    try {
      set({ loading: true, error: null });
      await axios.delete(`${API_BASE}/tasks/${id}`);
      await get().fetchTasks();
    } catch (error: unknown) {
      const err = error as { message?: string };
      set({ error: err.message, loading: false });
    }
  },
}));