import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, FolderGit2, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <nav className="navbar">
      <div 
        className="nav-brand" 
        style={{ cursor: 'pointer' }} 
        onClick={() => navigate('/')}
      >
        <FolderGit2 size={28} color="#6366f1" />
        TaskBoard
      </div>
      
      <div className="nav-links">
        <div className="nav-user">
          <User size={18} className="text-secondary" />
          <span>{user.name}</span>
          <span className={`role-badge ${user.role}`}>{user.role}</span>
        </div>
        
        <button 
          onClick={() => {
            logout();
            navigate('/login');
          }} 
          className="btn btn-secondary" 
          style={{ padding: '0.5rem 1rem' }}
          title="Sign Out"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
