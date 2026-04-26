'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { postsAPI } from '@/lib/api';
import PostForm from '@/components/PostForm';
import { Edit } from 'lucide-react';

export default function EditPostPage() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [post, setPost] = useState(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (!user) return;

    // Fetch all user's posts and find the one matching id
    postsAPI.getMy()
      .then((d) => {
        const found = (d.data || []).find((p) => p._id === id);
        if (!found) {
          router.push('/dashboard');
          return;
        }
        setPost(found);
      })
      .catch(() => router.push('/dashboard'))
      .finally(() => setFetching(false));
  }, [id, user, loading]);

  if (loading || fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-stone-400">Loading post...</div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-white border-b border-stone-200">
        <div className="section py-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <Edit size={20} className="text-amber-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-stone-900">Edit Post</h1>
              <p className="text-stone-500 text-sm truncate max-w-md">{post.title}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="section py-8 max-w-3xl">
        <div className="card p-8"><PostForm mode="edit" post={post} /></div>
      </div>
    </div>
  );
}
