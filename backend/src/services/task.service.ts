import Task from '../models/Task';
import Project from '../models/Project';
import { ITask } from '../models/types';
import AppError from '../utils/AppError';
import { Types } from 'mongoose';

export const createTask = async (
  projectId: string,
  userId: string,
  taskData: Partial<ITask>
): Promise<ITask> => {
  // Check if project exists and user is member
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const isMember = project.members.some(
    (m) => m.toString() === userId
  );

  if (!isMember) {
    throw new AppError('You do not have access to this project to create tasks', 403);
  }

  // Verify assignee is member of project if assignee is provided
  if (taskData.assignee) {
    const isAssigneeMember = project.members.some(
      (m) => m.toString() === taskData.assignee!.toString()
    );
    if (!isAssigneeMember) {
      throw new AppError('Assignee must be a member of the project', 400);
    }
  }

  const task = await Task.create({
    ...taskData,
    creator: new Types.ObjectId(userId),
    project: new Types.ObjectId(projectId),
  });

  return task.populate('creator assignee', 'name email role');
};

export interface TaskFilters {
  status?: string;
  priority?: string;
  assignee?: string;
  search?: string;
  sort?: string;
  page?: string;
  limit?: string;
}

export const getTasks = async (
  projectId: string,
  userId: string,
  filters: TaskFilters
): Promise<{ tasks: ITask[]; total: number; page: number; limit: number }> => {
  // Check if project exists and user has access
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const isMember = project.members.some(
    (m) => m.toString() === userId
  );

  if (!isMember) {
    throw new AppError('You do not have access to this project', 403);
  }

  const query: any = { project: new Types.ObjectId(projectId) };

  // Apply filters
  if (filters.status) {
    query.status = filters.status;
  }
  if (filters.priority) {
    query.priority = filters.priority;
  }
  if (filters.assignee) {
    query.assignee = new Types.ObjectId(filters.assignee);
  }
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
    ];
  }

  // Pagination parameters
  const page = parseInt(filters.page || '1', 10);
  const limit = parseInt(filters.limit || '100', 10); // Default to 100 for boards
  const skip = (page - 1) * limit;

  // Sorting
  let sortQuery: any = { createdAt: -1 };
  if (filters.sort) {
    const parts = filters.sort.split(':');
    sortQuery[parts[0]] = parts[1] === 'desc' ? -1 : 1;
  }

  const tasks = await Task.find(query)
    .populate('creator assignee', 'name email role')
    .sort(sortQuery)
    .skip(skip)
    .limit(limit);

  const total = await Task.countDocuments(query);

  return { tasks, total, page, limit };
};

export const getTaskById = async (taskId: string, userId: string): Promise<ITask> => {
  const task = await Task.findById(taskId).populate('creator assignee', 'name email role');
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  // Ensure user has access to task's project
  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Project not found for this task', 404);
  }

  const isMember = project.members.some(
    (m) => m.toString() === userId
  );

  if (!isMember) {
    throw new AppError('You do not have access to this task', 403);
  }

  return task;
};

export const updateTask = async (
  taskId: string,
  userId: string,
  updateData: Partial<ITask>
): Promise<ITask> => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  // Check if project exists and user is member
  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const isMember = project.members.some(
    (m) => m.toString() === userId
  );

  if (!isMember) {
    throw new AppError('You do not have permission to modify tasks in this project', 403);
  }

  // Verify assignee is member of project if assignee is updated
  if (updateData.assignee) {
    const isAssigneeMember = project.members.some(
      (m) => m.toString() === updateData.assignee!.toString()
    );
    if (!isAssigneeMember) {
      throw new AppError('Assignee must be a member of the project', 400);
    }
  }

  // Update properties
  if (updateData.title) task.title = updateData.title;
  if (updateData.description) task.description = updateData.description;
  if (updateData.status) task.status = updateData.status;
  if (updateData.priority) task.priority = updateData.priority;
  if (updateData.dueDate !== undefined) task.dueDate = updateData.dueDate ? updateData.dueDate : undefined;
  if (updateData.assignee !== undefined) {
    task.assignee = updateData.assignee ? new Types.ObjectId(updateData.assignee.toString()) : undefined;
  }

  await task.save();
  return task.populate('creator assignee', 'name email role');
};

export const deleteTask = async (taskId: string, userId: string): Promise<void> => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const project = await Project.findById(task.project);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const isMember = project.members.some(
    (m) => m.toString() === userId
  );

  if (!isMember) {
    throw new AppError('You do not have permission to delete tasks in this project', 403);
  }

  await Task.findByIdAndDelete(taskId);
};
