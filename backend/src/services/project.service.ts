import Project from '../models/Project';
import { IProject, IUser } from '../models/types';
import AppError from '../utils/AppError';
import { Types } from 'mongoose';

export const createProject = async (
  title: string,
  description: string,
  ownerId: string,
  members: string[] = []
): Promise<IProject> => {
  // Ensure owner is added to members if not already there
  const memberIds = new Set(members);
  memberIds.add(ownerId);

  const project = await Project.create({
    title,
    description,
    owner: new Types.ObjectId(ownerId),
    members: Array.from(memberIds).map((id) => new Types.ObjectId(id)),
  });

  return project;
};

export const getProjects = async (userId: string): Promise<IProject[]> => {
  const userObjectId = new Types.ObjectId(userId);
  return Project.find({
    $or: [{ owner: userObjectId }, { members: userObjectId }],
  }).populate('owner members', 'name email role');
};

export const getProjectById = async (
  projectId: string,
  userId: string
): Promise<IProject> => {
  const project = await Project.findById(projectId).populate(
    'owner members',
    'name email role'
  );

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Check permissions: Owner or Member or Admin user
  const isOwner = project.owner._id.toString() === userId;
  const isMember = project.members.some(
    (m) => m._id.toString() === userId
  );

  if (!isOwner && !isMember) {
    throw new AppError('You do not have access to this project', 403);
  }

  return project;
};

export const updateProject = async (
  projectId: string,
  user: IUser,
  updateData: Partial<{ title: string; description: string; members: string[] }>
): Promise<IProject> => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const isOwner = project.owner.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';

  // Only project owner or admin can update
  if (!isOwner && !isAdmin) {
    throw new AppError('Only the project owner or an admin can modify project details', 403);
  }

  if (updateData.title) project.title = updateData.title;
  if (updateData.description) project.description = updateData.description;

  if (updateData.members) {
    // Ensure owner is always in members
    const memberIds = new Set(updateData.members);
    memberIds.add(project.owner.toString());
    project.members = Array.from(memberIds).map((id) => new Types.ObjectId(id));
  }

  await project.save();
  return project.populate('owner members', 'name email role');
};

export const deleteProject = async (
  projectId: string,
  user: IUser
): Promise<void> => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  const isOwner = project.owner.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new AppError('Only the project owner or an admin can delete projects', 403);
  }

  await Project.findByIdAndDelete(projectId);
};
