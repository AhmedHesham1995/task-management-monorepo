import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  useProjects, 
  useCreateProject, 
  useUpdateProject, 
  useDeleteProject, 
  useUsers 
} from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2, FolderOpen, Users, Loader2 } from 'lucide-react';

export const ProjectsDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Queries
  const { data: projects, isLoading: projectsLoading, error: projectsError } = useProjects();
  const { data: allUsers } = useUsers();

  // Mutations
  const createProjectMutation = useCreateProject();
  const updateProjectMutation = useUpdateProject();
  const deleteProjectMutation = useDeleteProject();

  // State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const handleOpenCreateModal = () => {
    setEditingProject(null);
    setTitle('');
    setDescription('');
    setSelectedMembers([]);
    setFormError(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (project: any, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent card click navigation
    setEditingProject(project);
    setTitle(project.title);
    setDescription(project.description);
    // Extract user IDs of current members
    setSelectedMembers(project.members.map((m: any) => m._id || m));
    setFormError(null);
    setModalOpen(true);
  };

  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this project and all its tasks?')) {
      try {
        await deleteProjectMutation.mutateAsync(projectId);
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to delete project');
      }
    }
  };

  const handleMemberToggle = (userId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim() || !description.trim()) {
      setFormError('Title and description are required.');
      return;
    }

    try {
      if (editingProject) {
        await updateProjectMutation.mutateAsync({
          projectId: editingProject._id,
          projectData: {
            title,
            description,
            members: selectedMembers,
          },
        });
      } else {
        await createProjectMutation.mutateAsync({
          title,
          description,
          members: selectedMembers,
        });
      }
      setModalOpen(false);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'An error occurred while saving.');
    }
  };

  const isAdminOrOwner = (project: any) => {
    if (!user) return false;
    return user.role === 'admin' || (project.owner._id || project.owner) === user.id;
  };

  if (projectsLoading) {
    return (
      <div className="loading-spinner-container">
        <Loader2 className="spinner text-primary" size={40} />
      </div>
    );
  }

  if (projectsError) {
    return (
      <div className="empty-state">
        <div className="error-alert">
          Failed to load projects. Please try refreshing the page.
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="flex-between">
        <div>
          <h2>Your Projects</h2>
          <p>Select a project to view and manage tasks</p>
        </div>
        
        {/* Create Project Button - Available to all but fits Admin role perfectly */}
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          <Plus size={16} />
          Create Project
        </button>
      </div>

      {!projects || projects.length === 0 ? (
        <div className="empty-state glass-panel" style={{ marginTop: '2rem' }}>
          <FolderOpen size={48} className="text-muted" />
          <h3>No Projects Found</h3>
          <p>You aren't a member of any projects yet. Create a new project to get started!</p>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={16} />
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project: any) => (
            <div 
              key={project._id} 
              className="project-card glass-panel"
              onClick={() => navigate(`/projects/${project._id}`)}
            >
              <div className="project-card-header">
                <h3 className="project-title" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>
                  {project.title}
                </h3>
                
                {/* Edit/Delete controls: Available to project owner or Admin */}
                {isAdminOrOwner(project) && (
                  <div className="project-card-actions">
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.3rem', borderRadius: '4px' }}
                      onClick={(e) => handleOpenEditModal(project, e)}
                      title="Edit Project & Members"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      className="btn btn-danger" 
                      style={{ padding: '0.3rem', borderRadius: '4px' }}
                      onClick={(e) => handleDeleteProject(project._id, e)}
                      title="Delete Project"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
              
              <p style={{ fontSize: '0.9rem', marginBottom: '1rem', minHeight: '40px' }}>
                {project.description}
              </p>

              <div className="project-footer flex-between" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem', marginTop: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Owner: <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{project.owner.name}</span>
                </div>
                <div className="project-members" style={{ margin: 0 }}>
                  <Users size={14} className="text-muted" style={{ marginRight: '0.25rem' }} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {project.members.length} member{project.members.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? 'Edit Project Details' : 'Create New Project'}
      >
        {formError && <div className="error-alert">{formError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="proj-title">Project Title</label>
            <input
              id="proj-title"
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Apollo Guidance Subsystem"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="proj-desc">Description</label>
            <textarea
              id="proj-desc"
              className="form-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a summary of goals and objectives..."
            />
          </div>

          {/* Members Assignment Section - Fulfills admin requirement */}
          <div className="form-group">
            <label className="form-label">
              Project Members <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>(Select team members to grant access)</span>
            </label>
            <div 
              className="glass-panel" 
              style={{ 
                maxHeight: '160px', 
                overflowY: 'auto', 
                padding: '0.75rem',
                background: 'var(--bg-input)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}
            >
              {allUsers && allUsers.map((u: any) => {
                // If editing, check if user is owner of the project (owner cannot be removed!)
                const isOwner = editingProject && (editingProject.owner._id || editingProject.owner) === u._id;
                // For new projects, current user is the owner, so hide them or check & disable them
                const isCurrentUserOwner = !editingProject && user?.id === u._id;
                
                if (isOwner || isCurrentUserOwner) {
                  return (
                    <label key={u._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.75, cursor: 'default' }}>
                      <input type="checkbox" checked disabled />
                      <span style={{ fontSize: '0.9rem' }}>{u.name} ({u.email}) — <strong style={{ color: 'var(--primary)' }}>Owner</strong></span>
                    </label>
                  );
                }

                return (
                  <label key={u._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(u._id)}
                      onChange={() => handleMemberToggle(u._id)}
                    />
                    <span style={{ fontSize: '0.9rem' }}>{u.name} ({u.email})</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={createProjectMutation.isPending || updateProjectMutation.isPending}
            >
              {createProjectMutation.isPending || updateProjectMutation.isPending ? (
                <Loader2 className="spinner" size={16} />
              ) : editingProject ? (
                'Save Changes'
              ) : (
                'Create Project'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectsDashboard;
