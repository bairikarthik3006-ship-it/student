import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeMaterial } from '../services/geminiService';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export default function Upload() {
  const [user] = useAuthState(auth);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'analyzing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [metadata, setMetadata] = useState({
    title: '',
    subject: '',
    semester: '1',
    type: 'Notes' as 'Notes' | 'Question Paper' | 'Summary'
  });

  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setMetadata(prev => ({ ...prev, title: e.target.files![0].name.split('.')[0] }));
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setUploading(true);
    setStatus('uploading');
    setProgress(20);

    try {
      // 1. Upload to backend
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) throw new Error('Upload failed');
      const uploadData = await response.json();
      
      setProgress(50);
      setStatus('analyzing');

      // 2. Smart AI Analysis
      // For demo, we send a snippet (mocked as we don't have a real PDF parser on client)
      const analysis = await analyzeMaterial(file.name, "This is a study material for " + metadata.subject);
      
      setProgress(80);

      // 3. Save to Firestore
      const path = 'materials';
      try {
        await addDoc(collection(db, 'materials'), {
          ...metadata,
          filePath: uploadData.filePath,
          downloads: 0,
          starCount: 0,
          authorUid: user.uid,
          authorName: user.displayName || 'Anonymous',
          createdAt: serverTimestamp(),
          analysis
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }

      setProgress(100);
      setStatus('success');
      
      setTimeout(() => navigate('/materials'), 2000);
    } catch (error) {
      console.error("Upload Error:", error);
      setStatus('error');
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[#0A192F] text-white p-4">
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-yellow-400" />
          <h2 className="text-2xl font-bold mb-4">Please Login to Upload</h2>
          <button onClick={() => navigate('/login')} className="bg-purple-600 px-6 py-2 rounded-lg font-bold">Go to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0A192F] text-white py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-2">Upload Material</h1>
          <p className="text-gray-400">Share your resources and get AI-powered insights.</p>
        </div>

        <form onSubmit={handleUpload} className="space-y-8">
          <div className="bg-[#0D1E3A] p-8 rounded-3xl border border-white/5 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Material Title</label>
                <input 
                  required
                  value={metadata.title}
                  onChange={e => setMetadata({...metadata, title: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-purple-500 outline-none transition-all"
                  placeholder="e.g. Data Structures Unit 1"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Subject</label>
                <input 
                  required
                  value={metadata.subject}
                  onChange={e => setMetadata({...metadata, subject: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-purple-500 outline-none transition-all"
                  placeholder="e.g. Computer Science"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Semester</label>
                <select 
                  value={metadata.semester}
                  onChange={e => setMetadata({...metadata, semester: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-purple-500 outline-none transition-all"
                >
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-400">Type</label>
                <select 
                  value={metadata.type}
                  onChange={e => setMetadata({...metadata, type: e.target.value as any})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-purple-500 outline-none transition-all"
                >
                  <option value="Notes">Notes</option>
                  <option value="Question Paper">Question Paper</option>
                  <option value="Summary">Summary</option>
                </select>
              </div>
            </div>

            <div className="relative group">
              <input 
                type="file" 
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept=".pdf,.doc,.docx,.png,.jpg"
              />
              <div className={`border-2 border-dashed ${file ? 'border-green-500/50 bg-green-500/5' : 'border-white/10 bg-white/5'} rounded-2xl p-12 text-center transition-all group-hover:border-purple-500/50`}>
                {file ? (
                  <div className="flex flex-col items-center">
                    <FileText size={48} className="text-green-400 mb-4" />
                    <p className="text-lg font-medium text-white">{file.name}</p>
                    <p className="text-sm text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <UploadIcon size={48} className="text-gray-500 mb-4 group-hover:text-purple-400 transition-colors" />
                    <p className="text-lg font-medium text-white">Click or drag to upload</p>
                    <p className="text-sm text-gray-400">PDF, DOC, Images (Max 10MB)</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {status !== 'idle' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-[#0D1E3A] p-6 rounded-2xl border border-white/5"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {status === 'uploading' && <Loader2 className="animate-spin text-blue-400" />}
                    {status === 'analyzing' && <Sparkles className="animate-pulse text-purple-400" />}
                    {status === 'success' && <CheckCircle className="text-green-400" />}
                    {status === 'error' && <AlertCircle className="text-red-400" />}
                    <span className="font-medium">
                      {status === 'uploading' && 'Uploading file...'}
                      {status === 'analyzing' && 'AI is analyzing your material...'}
                      {status === 'success' && 'Upload complete!'}
                      {status === 'error' && 'Something went wrong.'}
                    </span>
                  </div>
                  <span className="text-gray-400 font-mono">{progress}%</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={`h-full ${status === 'error' ? 'bg-red-500' : 'bg-purple-600'}`}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            type="submit"
            disabled={!file || uploading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2"
          >
            {uploading ? 'Processing...' : 'Start Upload'}
          </button>
        </form>
      </div>
    </div>
  );
}
