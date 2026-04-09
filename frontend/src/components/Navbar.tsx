import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { BookOpen, LayoutDashboard, Upload, LogIn, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  return (
    <nav className="bg-[#0A192F] text-white border-b border-purple-500/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="p-2 bg-purple-600 rounded-lg group-hover:bg-purple-500 transition-colors">
              <BookOpen size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">ExamPrep AI</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/dashboard" className="flex items-center space-x-1 hover:text-purple-400 transition-colors">
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
            <Link to="/materials" className="flex items-center space-x-1 hover:text-purple-400 transition-colors">
              <BookOpen size={18} />
              <span>Materials</span>
            </Link>
            <Link to="/upload" className="flex items-center space-x-1 hover:text-purple-400 transition-colors">
              <Upload size={18} />
              <span>Upload</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className="flex items-center space-x-1 hover:text-purple-400 transition-colors">
                  <User size={18} />
                  <span className="hidden sm:inline">{user.displayName || 'Profile'}</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2 hover:bg-red-500/20 rounded-full transition-colors text-red-400"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link 
                to="/login" 
                className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-lg transition-all font-medium"
              >
                <LogIn size={18} />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
