import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Zap, ArrowRight, Star, Download } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: <BookOpen className="text-blue-400" />,
      title: "Vast Resource Library",
      description: "Access thousands of notes, question papers, and study guides curated for your course."
    },
    {
      icon: <Zap className="text-purple-400" />,
      title: "AI Analysis",
      description: "Our smart AI analyzes your uploads to extract key topics and important questions automatically."
    },
    {
      icon: <ShieldCheck className="text-green-400" />,
      title: "Verified Content",
      description: "All materials are peer-reviewed and verified to ensure accuracy and relevance."
    }
  ];

  return (
    <div className="min-h-screen bg-[#0A192F] text-white">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(147,51,234,0.1),transparent_50%)]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6"
            >
              Master Your Exams with <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">AI-Powered</span> Resources
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-gray-400 max-w-3xl mx-auto mb-10"
            >
              The ultimate platform for students to share, access, and analyze academic materials. 
              Get smart summaries and important questions in seconds.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link 
                to="/materials" 
                className="w-full sm:w-auto px-8 py-4 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/20"
              >
                Explore Materials <ArrowRight size={20} />
              </Link>
              <Link 
                to="/upload" 
                className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-lg border border-white/10 transition-all"
              >
                Upload Your Notes
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-[#0D1E3A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-8 bg-[#0A192F] rounded-2xl border border-white/5 hover:border-purple-500/30 transition-all group"
              >
                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-purple-400 mb-2">10k+</div>
              <div className="text-gray-400 uppercase text-sm tracking-widest">Materials</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400 mb-2">5k+</div>
              <div className="text-gray-400 uppercase text-sm tracking-widest">Students</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-400 mb-2">500+</div>
              <div className="text-gray-400 uppercase text-sm tracking-widest">Courses</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-yellow-400 mb-2">1M+</div>
              <div className="text-gray-400 uppercase text-sm tracking-widest">Downloads</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
