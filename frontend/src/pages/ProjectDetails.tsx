import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  useProjectDetails, 
  useTasks, 
  useCreateTask, 
  useUpdateTask, 
  useDeleteTask 
} from '../hooks/useApi';
import Modal from '../components/Modal';
import { 
  Plus, 
  Edit2, 
  ChevronLeft, 
  Filter, 
  Calendar, 
  ArrowRight, 
  ArrowLeft, 
  Loader2,
  Trash
} from 'lucide-react';

const COLUMNS = ['To Do', 'In Progress', 'Done'] as const;

export const ProjectDetails: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  // Filters State
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Queries
  const { 
    data: project, 
    isLoading: projectLoading, 
    error: projectError 
  } = useProjectDetails(projectId || '');
  
  const { 
    data: tasks, 
    isLoading: tasksLoading 
  } = useTasks(projectId || '', {
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    assignee: assigneeFilter || undefined,
    search: searchQuery || undefined,
  });

  // Mutations
  const createTaskMutation = useCreateTask(projectId || '');
  const updateTaskMutation = useUpdateTask(projectId || '');
  const deleteTaskMutation = useDeleteTask(projectId || '');

  // Form Modals State
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  
  // Task Form fields
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskStatus, setTaskStatus] = useState<'To Do' | 'In Progress' | 'Done'>('To Do');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDescription('');
    setTaskStatus('To Do');
    setTaskPriority('medium');
    setTaskDueDate('');
    setTaskAssignee('');
    setFormError(null);
    setTaskModalOpen(true);
  };

  const handleOpenEditModal = (task: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDescription(task.description);
    setTaskStatus(task.status);
    setTaskPriority(task.priority);
    setTaskDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
    setTaskAssignee(task.assignee?._id || task.assignee || '');
    setFormError(null);
    setTaskModalOpen(true);
  };

  const handleDeleteTask = async (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTaskMutation.mutateAsync(taskId);
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to delete task');
      }
    }
  };

  const handleMoveTaskStatus = async (task: any, newStatus: 'To Do' | 'In Progress' | 'Done', e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await updateTaskMutation.mutateAsync({
        taskId: task._id,
        taskData: { status: newStatus }
      });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!taskTitle.trim() || !taskDescription.trim()) {
      setFormError('Title and Description are required fields.');
      return;
    }

    const payload = {
      title: taskTitle,
      description: taskDescription,
      status: taskStatus,
      priority: taskPriority,
      dueDate: taskDueDate || null,
      assignee: taskAssignee || null,
    };

    try {
      if (editingTask) {
        await updateTaskMutation.mutateAsync({
          taskId: editingTask._id,
          taskData: payload,
        });
      } else {
        await createTaskMutation.mutateAsync(payload);
      }
      setTaskModalOpen(false);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save task.');
    }
  };

  // Reset all filters
  const handleClearFilters = () => {
    setStatusFilter('');
    setPriorityFilter('');
    setAssigneeFilter('');
    setSearchQuery('');
  };

  if (projectLoading) {
    return (
      <div className="loading-spinner-container">
        <Loader2 className="spinner text-primary" size={40} />
      </div>
    );
  }

  if (projectError || !project) {
    return (
      <div className="empty-state">
        <div className="error-alert">
          Unable to access project details. It may not exist or you don't have access permissions.
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          <ChevronLeft size={16} /> Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="main-content">
      {/* Header breadcrumb */}
      <button 
        className="btn btn-secondary" 
        style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', marginBottom: '1rem' }}
        onClick={() => navigate('/')}
      >
        <ChevronLeft size={16} /> Back to Projects
      </button>

      {/* Project Meta Details */}
      <div className="flex-between">
        <div>
          <h2>{project.title}</h2>
          <p style={{ marginTop: '0.25rem' }}>{project.description}</p>
        </div>
        
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          <Plus size={16} />
          Add New Task
        </button>
      </div>

      {/* Filters and Search controls */}
      <div className="controls-panel glass-panel">
        <div className="filters-group">
          <Filter size={16} className="text-muted" />
          
          <select 
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            {COLUMNS.map(col => <option key={col} value={col}>{col}</option>)}
          </select>

          <select 
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select 
            className="filter-select"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
          >
            <option value="">All Assignees</option>
            <option value="unassigned">Unassigned</option>
            {project.members.map((m: any) => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>

          {(statusFilter || priorityFilter || assigneeFilter || searchQuery) && (
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Kanban Board Container */}
      {tasksLoading ? (
        <div className="loading-spinner-container">
          <Loader2 className="spinner text-primary" size={30} />
        </div>
      ) : (
        <div className="kanban-board">
          {COLUMNS.map((column) => {
            const columnTasks = tasks?.filter((t: any) => t.status === column) || [];
            
            return (
              <div key={column} className="kanban-column">
                <div className="kanban-column-header">
                  <div className="column-title">
                    <span 
                      style={{ 
                        width: '8px', 
                        height: '8px', 
                        borderRadius: '50%', 
                        background: column === 'To Do' ? 'var(--accent)' : column === 'In Progress' ? 'var(--warning)' : 'var(--success)' 
                      }} 
                    />
                    <h4>{column}</h4>
                  </div>
                  <span className="task-count">{columnTasks.length}</span>
                </div>

                <div className="task-list">
                  {columnTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      No tasks in this column
                    </div>
                  ) : (
                    columnTasks.map((task: any) => (
                      <div 
                        key={task._id} 
                        className={`task-card glass-panel priority-${task.priority}`}
                        onClick={(e) => handleOpenEditModal(task, e)}
                      >
                        <div className="task-header">
                          <span className={`priority-tag ${task.priority}`}>{task.priority}</span>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '0.2rem', borderRadius: '4px', background: 'transparent', border: 'none' }}
                              onClick={(e) => handleOpenEditModal(task, e)}
                              title="Edit Task"
                            >
                              <Edit2 size={12} className="text-secondary" />
                            </button>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '0.2rem', borderRadius: '4px', background: 'transparent', border: 'none' }}
                              onClick={(e) => handleDeleteTask(task._id, e)}
                              title="Delete Task"
                            >
                              <Trash size={12} className="text-danger" />
                            </button>
                          </div>
                        </div>

                        <h4 className="task-title" style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                          {task.title}
                        </h4>
                        
                        <p className="task-body">{task.description}</p>

                        <div className="task-footer">
                          <div className="task-due-date">
                            <Calendar size={12} />
                            <span>
                              {task.dueDate 
                                ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                                : 'No date'}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {/* Column Navigation Controls for quick movement */}
                            <div style={{ display: 'flex', gap: '0.2rem' }}>
                              {column !== 'To Do' && (
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '0.15rem 0.3rem', borderRadius: '4px' }}
                                  onClick={(e) => handleMoveTaskStatus(
                                    task, 
                                    column === 'In Progress' ? 'To Do' : 'In Progress', 
                                    e
                                  )}
                                  title="Move Left"
                                >
                                  <ArrowLeft size={10} />
                                </button>
                              )}
                              {column !== 'Done' && (
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '0.15rem 0.3rem', borderRadius: '4px' }}
                                  onClick={(e) => handleMoveTaskStatus(
                                    task, 
                                    column === 'To Do' ? 'In Progress' : 'Done', 
                                    e
                                  )}
                                  title="Move Right"
                                >
                                  <ArrowRight size={10} />
                                </button>
                              )}
                            </div>

                            {/* Assignee Avatar */}
                            <div 
                              className="member-avatar" 
                              style={{ width: '24px', height: '24px', fontSize: '0.65rem', margin: 0 }}
                              title={task.assignee ? `Assigned to: ${task.assignee.name}` : 'Unassigned'}
                            >
                              {task.assignee ? task.assignee.name.substring(0, 2).toUpperCase() : '?'}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Creation / Edit Modal */}
      <Modal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={editingTask ? 'Edit Task Details' : 'Create Task'}
      >
        {formError && <div className="error-alert">{formError}</div>}
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="task-title">Task Title</label>
            <input
              id="task-title"
              type="text"
              className="form-input"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Draft primary telemetry specs"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              className="form-input"
              rows={3}
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Describe requirements and criteria for task completion..."
            />
          </div>

          <div 
            style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '1rem' 
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="task-status">Status</label>
              <select
                id="task-status"
                className="form-select"
                value={taskStatus}
                onChange={(e) => setTaskStatus(e.target.value as any)}
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                className="form-select"
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as any)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div 
            style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '1rem' 
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="task-date">Due Date</label>
              <input
                id="task-date"
                type="date"
                className="form-input"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
              />
            </div>

            {/* Assignee selection from Project members list */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-assignee">Assignee</label>
              <select
                id="task-assignee"
                className="form-select"
                value={taskAssignee}
                onChange={(e) => setTaskAssignee(e.target.value)}
              >
                <option value="">Unassigned</option>
                {project.members.map((m: any) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => setTaskModalOpen(false)}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
            >
              {createTaskMutation.isPending || updateTaskMutation.isPending ? (
                <Loader2 className="spinner" size={16} />
              ) : editingTask ? (
                'Save Changes'
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetails;
