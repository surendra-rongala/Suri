import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Image as ImageIcon, Send, X, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useAuthStore } from '../store/authStore';
import { useTimelineStore } from '../store/timelineStore';
import Card from '../components/ui/Card';

export default function TimelinePage() {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  
  const { user, profile } = useAuthStore();
  const { posts, loading, uploading, uploadProgress, initialize, addPost, cleanup } = useTimelineStore();
  const navigate = useNavigate();

  const partnerId = profile?.partnerId;

  useEffect(() => {
    if (user && partnerId) {
      initialize(user.uid, partnerId);
    }
    return () => cleanup();
  }, [user, partnerId, initialize, cleanup]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setIsComposing(true);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
  };

  const handlePost = async () => {
    if ((!text.trim() && !file) || !user || !partnerId) return;
    
    try {
      await addPost(user.uid, partnerId, text, file);
      setText('');
      removeFile();
      setIsComposing(false);
    } catch (error) {
      console.error("Failed to post", error);
    }
  };

  const formatPostTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, 'MMM d, h:mm a');
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[100dvh] max-w-md mx-auto bg-[var(--color-bg-primary)] w-full items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--color-border)] border-t-[var(--color-accent-primary)] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] max-w-md mx-auto bg-[var(--color-bg-primary)] relative">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-[var(--color-bg-glass)] backdrop-blur-md border-b border-[var(--color-border)] sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-2 -ml-2 rounded-full hover:bg-[var(--color-bg-card)] transition-colors cursor-pointer text-[var(--color-text-secondary)]">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="font-semibold text-[var(--color-text-primary)] text-lg">Shared Timeline</h2>
        </div>
        {!isComposing && (
          <button onClick={() => setIsComposing(true)} className="text-sm font-medium gradient-text cursor-pointer">
            New Post
          </button>
        )}
      </div>

      {/* Composer Area */}
      <AnimatePresence>
        {isComposing && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            exit={{ opacity: 0, height: 0 }}
            className="border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] overflow-hidden z-20"
          >
            <div className="p-4">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share a memory or thought..."
                className="w-full bg-transparent text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] resize-none focus:outline-none min-h-[80px]"
                disabled={uploading}
              />
              
              {preview && (
                <div className="relative inline-block mt-3">
                  <img src={preview} alt="Upload preview" className="h-32 rounded-[var(--radius-md)] object-cover border border-[var(--color-border)]" />
                  <button onClick={removeFile} disabled={uploading} className="absolute -top-2 -right-2 p-1 bg-[var(--color-bg-elevated)] rounded-full text-white hover:bg-[var(--color-error)] transition-colors shadow-lg cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {uploading && file && (
                <div className="w-full h-1 bg-[var(--color-bg-card)] rounded-full overflow-hidden mt-3">
                  <div className="h-full gradient-bg transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}

              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  <label className="p-2 rounded-full bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] hover:text-[var(--color-accent-primary)] hover:bg-[rgba(232,67,147,0.1)] transition-colors cursor-pointer relative overflow-hidden">
                    <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" disabled={uploading} />
                    <ImageIcon className="w-5 h-5" />
                  </label>
                </div>
                
                <div className="flex gap-3">
                  <button onClick={() => { setIsComposing(false); setText(''); removeFile(); }} disabled={uploading} className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer">
                    Cancel
                  </button>
                  <button 
                    onClick={handlePost} 
                    disabled={(!text.trim() && !file) || uploading}
                    className="px-5 py-2 text-sm font-semibold gradient-bg text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Post
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {posts.length === 0 ? (
          <div className="text-center mt-20 text-[var(--color-text-muted)]">
            <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Your timeline is empty.</p>
            <p className="text-sm">Share your first memory together.</p>
          </div>
        ) : (
          posts.map((post) => (
            <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="overflow-hidden p-0 border border-[var(--color-border)]">
                {/* Author Info */}
                <div className="flex items-center gap-2 px-4 pt-4 pb-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${post.userId === user?.uid ? 'bg-gradient-to-br from-blue-500 to-cyan-400' : 'bg-gradient-to-br from-pink-500 to-purple-600'}`}>
                    {post.userId === user?.uid ? profile?.displayName?.charAt(0).toUpperCase() || 'Y' : 'P'}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-[var(--color-text-primary)]">
                      {post.userId === user?.uid ? 'You' : 'Partner'}
                    </p>
                    <p className="text-[10px] text-[var(--color-text-muted)]">{formatPostTime(post.createdAt)}</p>
                  </div>
                </div>

                {/* Content */}
                {post.imageUrl && (
                  <div className="w-full bg-black">
                    <img src={post.imageUrl} alt="Timeline memory" className="w-full max-h-96 object-contain" />
                  </div>
                )}
                {post.text && (
                  <div className="px-4 py-3 text-[15px] text-[var(--color-text-primary)] whitespace-pre-wrap leading-relaxed">
                    {post.text}
                  </div>
                )}
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
