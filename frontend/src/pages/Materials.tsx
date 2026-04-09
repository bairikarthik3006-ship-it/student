import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, increment, arrayUnion, setDoc, getDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Search, Filter, Star, Download, FileText, ChevronRight, Sparkles, X, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Material } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { Link } from 'react-router-dom';

export default function Materials() {
  const [user, authLoading] = useAuthState(auth);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    const path = 'materials';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Material));
      setMaterials(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user, authLoading]);

  const handleStar = async (materialId: string) => {
    if (!user) return;
    const path = `materials/${materialId}`;
    try {
      const materialRef = doc(db, 'materials', materialId);
      const activityRef = doc(db, 'activities', user.uid);

      await updateDoc(materialRef, { starCount: increment(1) });
      
      const activitySnap = await getDoc(activityRef);
      if (activitySnap.exists()) {
        await updateDoc(activityRef, { starred: arrayUnion(materialId) });
      } else {
        await setDoc(activityRef, { userId: user.uid, starred: [materialId], downloads: [], recent: [] });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleDownload = async (material: Material) => {
    if (!user) return;
    const path = `materials/${material.id}`;
    try {
      window.open(material.filePath, '_blank');
      
      const materialRef = doc(db, 'materials', material.id);
      const activityRef = doc(db, 'activities', user.uid);

      await updateDoc(materialRef, { downloads: increment(1) });
      await updateDoc(activityRef, { downloads: arrayUnion(material.id), recent: arrayUnion(material.id) });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'All' || m.type === filterType;
    return matchesSearch && matchesFilter;
  });

  if (!user && !authLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[#0A192F] text-white p-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-purple-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <LogIn className="text-purple-400" size={32} />
          </div>
          <h2 className="text-2xl font-bold mb-4">Login to View Materials</h2>
          <p className="text-gray-400 mb-8">You need to be signed in to browse and download study resources.</p>
          <Link to="/login" className="inline-block bg-purple-600 hover:bg-purple-500 px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-purple-500/20">
            Sign In Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0A192F] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold mb-2">Academic Resources</h1>
            <p className="text-gray-400">Browse and download study materials shared by students.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="text" 
                placeholder="Search materials..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 w-full sm:w-64 focus:border-purple-500 outline-none transition-all"
              />
            </div>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3">
              <Filter size={18} className="text-gray-500" />
              <select 
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="bg-transparent py-2 outline-none cursor-pointer"
              >
                <option value="All">All Types</option>
                <option value="Notes">Notes</option>
                <option value="Question Paper">Question Paper</option>
                <option value="Summary">Summary</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMaterials.map((material) => (
              <motion.div 
                key={material.id}
                layoutId={material.id}
                onClick={() => setSelectedMaterial(material)}
                className="bg-[#0D1E3A] rounded-2xl border border-white/5 p-6 hover:border-purple-500/30 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl ${
                    material.type === 'Notes' ? 'bg-blue-500/10 text-blue-400' : 
                    material.type === 'Question Paper' ? 'bg-orange-500/10 text-orange-400' : 
                    'bg-green-500/10 text-green-400'
                  }`}>
                    <FileText size={24} />
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <Star size={14} />
                    <span>{material.starCount}</span>
                  </div>
                </div>
                
                <h3 className="text-lg font-bold mb-1 group-hover:text-purple-400 transition-colors line-clamp-1">{material.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{material.subject} • Sem {material.semester}</p>
                
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <span className="text-xs text-gray-500">By {material.authorName}</span>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Download size={12} />
                    <span>{material.downloads}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Material Detail Modal */}
        <AnimatePresence>
          {selectedMaterial && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedMaterial(null)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                layoutId={selectedMaterial.id}
                className="relative w-full max-w-2xl bg-[#0D1E3A] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
              >
                <button 
                  onClick={() => setSelectedMaterial(null)}
                  className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors z-10"
                >
                  <X size={20} />
                </button>

                <div className="p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-4 bg-purple-600/20 rounded-2xl text-purple-400">
                      <FileText size={32} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">{selectedMaterial.title}</h2>
                      <p className="text-gray-400">{selectedMaterial.subject} • Semester {selectedMaterial.semester} • {selectedMaterial.type}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleStar(selectedMaterial.id); }}
                      className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 py-3 rounded-xl transition-all border border-white/10"
                    >
                      <Star size={18} className="text-yellow-400" />
                      <span>Star ({selectedMaterial.starCount})</span>
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDownload(selectedMaterial); }}
                      className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 py-3 rounded-xl transition-all shadow-lg shadow-purple-500/20"
                    >
                      <Download size={18} />
                      <span>Download</span>
                    </button>
                  </div>

                  {selectedMaterial.analysis && (
                    <div className="space-y-6 bg-white/5 p-6 rounded-2xl border border-purple-500/20">
                      <div className="flex items-center gap-2 text-purple-400 font-bold">
                        <Sparkles size={18} />
                        <span>AI Smart Analysis</span>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Summary</h4>
                        <p className="text-gray-400 text-sm leading-relaxed">{selectedMaterial.analysis.summary}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Important Questions</h4>
                          <ul className="space-y-2">
                            {selectedMaterial.analysis.importantQuestions.map((q, i) => (
                              <li key={i} className="text-xs text-gray-400 flex gap-2">
                                <span className="text-purple-500">•</span> {q}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Key Topics</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedMaterial.analysis.topics.map((t, i) => (
                              <span key={i} className="px-2 py-1 bg-white/5 rounded text-[10px] text-gray-400 border border-white/10">{t}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
