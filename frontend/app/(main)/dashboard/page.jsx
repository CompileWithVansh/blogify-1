'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { postsAPI, formatDate } from '@/lib/api';
import { toast } from 'sonner';
import { PenLine, Eye, Edit, Trash2, FileText, Clock, Feather, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [posts, setPosts]     = useState([]);
  const [fetching, setFetching] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user) {
      postsAPI.getMy()
        .then((d) => setPosts(d.data || []))
        .catch(() => {})
        .finally(() => setFetching(false));
    }
  }, [user, loading]);

  async function handleDelete(id) {
    if (!confirm('Delete this post?')) return;
    setDeletingId(id);
    try {
      await postsAPI.delete(id);
      setPosts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Post deleted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const totalWords = posts.reduce((s, p) => s + (p.content?.split(/\s+/).length || 0), 0);

  if (loading || fetching) return <div className="section py-20 text-center text-stone-400">Loading...</div>;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-white border-b border-stone-200">
        <div className="section py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-1">Dashboard</p>
              <h1 className="text-3xl font-bold text-stone-900">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
              <p className="text-stone-500 mt-1">Manage your posts and track your writing.</p>
            </div>
            <Link href="/blog/create" className="btn-primary shrink-0"><PenLine size={16} /> New Post</Link>
          </div>
        </div>
      </div>

      <div className="section py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {[
            { icon: FileText, label: 'Total Posts', value: posts.length, color: 'indigo' },
            { icon: Eye,      label: 'Total Views', value: posts.reduce((s, p) => s + (p.views || 0), 0), color: 'emerald' },
            { icon: Clock,    label: 'Total Words',  value: totalWords.toLocaleString(), color: 'violet' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-${color}-50`}>
                <Icon size={18} className={`text-${color}-600`} />
              </div>
              <div className="text-2xl font-bold text-stone-900">{value}</div>
              <div className="text-sm text-stone-500">{label}</div>
            </div>
          ))}
        </div>

        {/* Posts list */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Your Posts</h2>
            {posts.length > 0 && <span className="text-xs bg-stone-100 text-stone-600 px-2.5 py-1 rounded-full font-semibold">{posts.length} total</span>}
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-20 px-6">
              <Feather size={28} className="mx-auto mb-4 text-stone-300" />
              <h3 className="font-semibold text-stone-700 mb-2">No posts yet</h3>
              <p className="text-stone-400 mb-6 text-sm">Start writing and your posts will appear here.</p>
              <Link href="/blog/create" className="btn-primary"><PenLine size={16} /> Write your first post</Link>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {posts.map((post) => (
                <div key={post._id} className="flex items-center gap-4 px-6 py-4 hover:bg-stone-50 transition group">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/blog/${post.slug}`} className="font-semibold text-stone-900 hover:text-indigo-600 transition truncate block">{post.title}</Link>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-stone-400">
                      <span>{formatDate(post.createdAt)}</span>
                      {post.category && <span className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full capitalize">{post.category}</span>}
                      <span className="flex items-center gap-1"><Eye size={11} /> {post.views || 0}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition shrink-0">
                    <Link href={`/blog/${post.slug}`} className="p-2 rounded-lg text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 transition"><Eye size={15} /></Link>
                    <Link href={`/blog/edit/${post._id}`} className="p-2 rounded-lg text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 transition"><Edit size={15} /></Link>
                    <button onClick={() => handleDelete(post._id)} disabled={deletingId === post._id}
                      className="p-2 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 transition">
                      {deletingId === post._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
