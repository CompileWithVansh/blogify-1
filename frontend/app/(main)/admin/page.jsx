'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { adminAPI, formatDate } from '@/lib/api';
import { getAvatar } from '@/lib/avatar';
import { toast } from 'sonner';
import { Shield, Trash2, Users, FileText, Loader2 } from 'lucide-react';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [posts, setPosts]               = useState([]);
  const [users, setUsers]               = useState([]);
  const [tab, setTab]                   = useState('posts');
  const [deletingPostId, setDeletingPostId] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) { router.push('/'); return; }
    if (user?.role === 'admin') {
      adminAPI.getAllPosts().then((d) => setPosts(d.data || [])).catch(() => {});
      adminAPI.getAllUsers().then((d) => setUsers(d.data || [])).catch(() => {});
    }
  }, [user, loading]);

  async function handleDeletePost(id) {
    if (!confirm('Delete this post?')) return;
    setDeletingPostId(id);
    try {
      await adminAPI.deletePost(id);
      setPosts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Post deleted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingPostId(null);
    }
  }

  async function handleRoleChange(userId, role) {
    try {
      await adminAPI.changeRole(userId, role);
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role } : u));
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDeleteUser(id, name) {
    if (!confirm(`Delete "${name}" and all their posts? This cannot be undone.`)) return;
    setDeletingUserId(id);
    try {
      await adminAPI.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success(`${name} removed`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingUserId(null);
    }
  }

  if (loading) return null;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-white border-b border-stone-200">
        <div className="section py-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <Shield size={20} className="text-red-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-stone-900">Admin Panel</h1>
              <p className="text-stone-500 text-sm">{posts.length} posts · {users.length} users</p>
            </div>
          </div>
        </div>
      </div>

      <div className="section py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab('posts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${tab === 'posts' ? 'bg-indigo-600 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'}`}>
            <FileText size={15} /> All Posts ({posts.length})
          </button>
          <button onClick={() => setTab('users')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${tab === 'users' ? 'bg-indigo-600 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'}`}>
            <Users size={15} /> All Users ({users.length})
          </button>
        </div>

        {/* Posts tab */}
        {tab === 'posts' && (
          <div className="card overflow-hidden">
            {posts.length === 0 ? (
              <p className="text-center py-12 text-stone-400">No posts yet.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {posts.map((post) => (
                  <div key={post._id} className="flex items-center gap-4 px-6 py-4 hover:bg-stone-50 transition group">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-stone-900 truncate">{post.title}</p>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-stone-400">
                        <span>by {post.author?.name || 'Unknown'}</span>
                        <span>{formatDate(post.createdAt)}</span>
                        {post.category && <span className="capitalize">{post.category}</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeletePost(post._id)}
                      disabled={deletingPostId === post._id}
                      className="p-2 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
                    >
                      {deletingPostId === post._id
                        ? <Loader2 size={15} className="animate-spin" />
                        : <Trash2 size={15} />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users tab */}
        {tab === 'users' && (
          <div className="card overflow-hidden">
            <div className="divide-y divide-stone-100">
              {users.map((u) => (
                <div key={u._id} className="flex items-center gap-4 px-6 py-4">
                  <img
                    src={u.avatar || getAvatar(u.name)}
                    alt={u.name}
                    className="w-9 h-9 rounded-full border border-stone-200 shrink-0 bg-indigo-50"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-stone-900">{u.name}</p>
                    <p className="text-xs text-stone-400">{u.email}</p>
                  </div>
                  {/* Lock super admin — no role change, no delete */}
                  {u.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL ? (
                    <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-100">
                      👑 Super Admin
                    </span>
                  ) : (
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer ${
                        u.role === 'admin'
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : 'bg-stone-100 text-stone-600 border-stone-200'
                      }`}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  )}
                  {u._id !== user?._id && u.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL && (
                    <button
                      onClick={() => handleDeleteUser(u._id, u.name)}
                      disabled={deletingUserId === u._id}
                      className="p-2 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 transition ml-1"
                      title="Delete user"
                    >
                      {deletingUserId === u._id
                        ? <Loader2 size={15} className="animate-spin" />
                        : <Trash2 size={15} />}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
