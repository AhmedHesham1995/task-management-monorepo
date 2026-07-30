import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

// --- Users Hook ---
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await api.get('/users');
      return response.data.data.users;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes stale time
  });
};

// --- Projects Hooks ---
export const useProjects = () => {
  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await api.get('/projects');
      return response.data.data.projects;
    },
  });
};

export const useProjectDetails = (projectId: string) => {
  return useQuery({
    queryKey: ['projects', projectId],
    queryFn: async () => {
      const response = await api.get(`/projects/${projectId}`);
      return response.data.data.project;
    },
    enabled: !!projectId,
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (projectData: { title: string; description: string; members?: string[] }) => {
      const response = await api.post('/projects', projectData);
      return response.data.data.project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      projectId,
      projectData,
    }: {
      projectId: string;
      projectData: { title?: string; description?: string; members?: string[] };
    }) => {
      const response = await api.patch(`/projects/${projectId}`, projectData);
      return response.data.data.project;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (projectId: string) => {
      await api.delete(`/projects/${projectId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

// --- Tasks Hooks ---
export interface TaskFilters {
  status?: string;
  priority?: string;
  assignee?: string;
  search?: string;
}

export const useTasks = (projectId: string, filters: TaskFilters = {}) => {
  return useQuery({
    queryKey: ['tasks', projectId, filters],
    queryFn: async () => {
      const response = await api.get(`/projects/${projectId}/tasks`, {
        params: filters,
      });
      return response.data.data.tasks;
    },
    enabled: !!projectId,
  });
};

export const useCreateTask = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (taskData: {
      title: string;
      description: string;
      status?: string;
      priority?: string;
      dueDate?: string | null;
      assignee?: string | null;
    }) => {
      const response = await api.post(`/projects/${projectId}/tasks`, taskData);
      return response.data.data.task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });
};

export const useUpdateTask = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      taskId,
      taskData,
    }: {
      taskId: string;
      taskData: {
        title?: string;
        description?: string;
        status?: string;
        priority?: string;
        dueDate?: string | null;
        assignee?: string | null;
      };
    }) => {
      const response = await api.patch(`/tasks/${taskId}`, taskData);
      return response.data.data.task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });
};

export const useDeleteTask = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: string) => {
      await api.delete(`/tasks/${taskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });
};
