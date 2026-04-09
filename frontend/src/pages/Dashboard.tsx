import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { LayoutDashboard, BookOpen, Star, Download, Clock, TrendingUp, User, ChevronRight, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { Material, UserProfile, UserActivity } from '../types';
import { Link } from 'react-router-dom';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export default function Dashboard() {
  const [user, authLoading] = useAuthState(auth);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentUploads, setRecentUploads] = useState<Material[]>([]);
  const [popularMaterials, setPopularMaterials] = useState<Material[]>([]);
  const [activity, setActivity] = useState<UserActivity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !user) return;

    // Fetch Profile
    const fetchProfile = async () => {
      const path = `users/${user.uid}`;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) setProfile(docSnap.data() as UserProfile);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    };

    // Fetch Activity
    const fetchActivity = async () => {
      const path = `activities/${user.uid}`;
      try {
        const docRef = doc(db, 'activities', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) setActivity(docSnap.data() as UserActivity);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    };

    // Fetch Recent Uploads
    const pathRecent = 'materials';
    const qRecent = query(collection(db, pathRecent), orderBy('createdAt', 'desc'), limit(5));
    const unsubRecent = onSnapshot(qRecent, (snap) => {
      setRecentUploads(snap.docs.map(d => ({ id: d.id, ...d.data() } as Material)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, pathRecent);
    });

    // Fetch Popular Materials
    const pathPopular = 'materials';
    const qPopular = query(collection(db, pathPopular), orderBy('downloads', 'desc'), limit(5));
    const unsubPopular = onSnapshot(qPopular, (snap) => {
      setPopularMaterials(snap.docs.map(d => ({ id: d.id, ...d.data() } as Material)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, pathPopular);
      setLoading(false);
    });

    fetchProfile();
    fetchActivity();
    return () => {
      unsubRecent();
      unsubPopular();
    };
  }, [user, authLoading]);

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[#0A192F] text-white p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[#0A192F] text-white p-4">
        <div className="text-center">
          <User size={48} className="mx-auto mb-4 text-gray-500" />
          <h2 className="text-2xl font-bold mb-4">Please Login to View Dashboard</h2>
          <Link to="/login" className="bg-purple-600 px-6 py-2 rounded-lg font-bold">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0A192F] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome, {profile?.name || user.displayName}</h1>
            <p className="text-gray-400">{profile?.course} • Semester {profile?.semester}</p>
          </div>
          <div className="flex gap-4">
            <Link to="/upload" className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2">
              <BookOpen size={18} />
              <span>New Upload</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-[#0D1E3A] p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
                <Download size={24} />
              </div>
              <span className="text-xs text-gray-500">Total</span>
            </div>
            <div className="text-3xl font-bold mb-1">{activity?.downloads.length || 0}</div>
            <div className="text-gray-400 text-sm">Materials Downloaded</div>
          </div>
          <div className="bg-[#0D1E3A] p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-500/10 text-yellow-400 rounded-xl">
                <Star size={24} />
              </div>
              <span className="text-xs text-gray-500">Total</span>
            </div>
            <div className="text-3xl font-bold mb-1">{activity?.starred.length || 0}</div>
            <div className="text-gray-400 text-sm">Materials Starred</div>
          </div>
          <div className="bg-[#0D1E3A] p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
                <TrendingUp size={24} />
              </div>
              <span className="text-xs text-gray-500">Rank</span>
            </div>
            <div className="text-3xl font-bold mb-1">Top 10%</div>
            <div className="text-gray-400 text-sm">Active Contributor</div>
          </div>
          <div className="bg-[#0D1E3A] p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/10 text-green-400 rounded-xl">
                <Clock size={24} />
              </div>
              <span className="text-xs text-gray-500">Recent</span>
            </div>
            <div className="text-3xl font-bold mb-1">{activity?.recent.length || 0}</div>
            <div className="text-gray-400 text-sm">Items Accessed</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Recent Uploads */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Clock className="text-purple-400" size={24} />
                Recent Uploads
              </h2>
              <Link to="/materials" className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </div>
            <div className="space-y-4">
              {recentUploads.map((material) => (
                <div key={material.id} className="bg-[#0D1E3A] p-4 rounded-xl border border-white/5 flex items-center justify-between hover:border-purple-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-lg text-gray-400">
                      <FileText size={20} />
                    </div>
                    <div>
                      <div className="font-bold">{material.title}</div>
                      <div className="text-xs text-gray-500">{material.subject} • {material.type}</div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">By {material.authorName}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Popular Materials */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <TrendingUp className="text-blue-400" size={24} />
                Popular Materials
              </h2>
              <Link to="/materials" className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </div>
            <div className="space-y-4">
              {popularMaterials.map((material) => (
                <div key={material.id} className="bg-[#0D1E3A] p-4 rounded-xl border border-white/5 flex items-center justify-between hover:border-blue-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-lg text-gray-400">
                      <FileText size={20} />
                    </div>
                    <div>
                      <div className="font-bold">{material.title}</div>
                      <div className="text-xs text-gray-500">{material.subject} • {material.downloads} downloads</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-yellow-400">
                    <Star size={14} />
                    <span className="text-xs font-bold">{material.starCount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
