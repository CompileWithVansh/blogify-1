'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { postsAPI, formatDate } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { ArrowLeft, Clock, Calendar, Eye, Tag, Trash2, Edit } from 'lucide-react';
import { getAvatar } from '@/lib/avatar';
import { toast } from 'sonner';

export default function PostPage() {
  const { slug } = useParams();
  const { user }  = useAuth();
  const router    = useRouter();
  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const hasFetched = useRef(false); // prevents React Strict Mode double-fetch

  useEffect(() => {
    if (hasFetched.current) return; // skip second call in dev Strict Mode
    hasFetched.current = true;

    postsAPI.getBySlug(slug)
      .then((d) => setPost(d.data))
      .catch(() => router.push('/not-found'))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleDelete() {
    if (!confirm('Delete this post?')) return;
    setDeleting(true);
    try {
      await postsAPI.delete(post._id);
      toast.success('Post deleted');
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.message);
      setDeleting(false);
    }
  }

  const isOwner   = user && user._id === post?.author?._id;
  const isAdmin   = user?.role === 'admin';
  const canEdit   = isOwner;                    // only owner can edit
  const canDelete = isOwner || isAdmin;         // owner OR admin can delete

  if (loading) return <div className="section py-20 text-center text-stone-400">Loading...</div>;
  if (!post)   return null;

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-stone-200 sticky top-16 z-40">
        <div className="section h-12 flex items-center">
          <Link href="/blog" className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-indigo-600 transition font-medium">
            <ArrowLeft size={15} /> Back to Blog
          </Link>
        </div>
      </div>

      <article className="section py-12 max-w-3xl">
        {post.category && (
          <span className="inline-block bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
            {post.category}
          </span>
        )}

        <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-6 leading-tight">{post.title}</h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500 mb-8 pb-6 border-b border-stone-200">
          {post.author && (
            <div className="flex items-center gap-2">
              <img
                src={getAvatar(post.author.name)}
                alt={post.author.name}
                width={36} height={36}
                className="w-9 h-9 rounded-full border-2 border-stone-200 bg-stone-50"
              />
              <span className="font-semibold text-stone-700">{post.author.name}</span>
            </div>
          )}
          <span className="flex items-center gap-1.5"><Calendar size={14} />{formatDate(post.createdAt)}</span>
          {post.readTime && <span className="flex items-center gap-1.5"><Clock size={14} />{post.readTime} min read</span>}
          <span className="flex items-center gap-1.5"><Eye size={14} />{post.views} views</span>
        </div>

        {post.coverImage && (
          <div className="relative w-full h-72 md:h-96 rounded-3xl overflow-hidden mb-10 shadow-lg">
            <Image src={post.coverImage} alt={post.title} fill className="object-cover" priority />
          </div>
        )}

        {post.excerpt && (
          <div className="bg-indigo-50 border-l-4 border-indigo-400 rounded-r-2xl px-6 py-4 mb-8 text-indigo-800 font-medium text-lg">
            {post.excerpt}
          </div>
        )}

        <div className="blog-content" dangerouslySetInnerHTML={{
          __html: (post.content || '').replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br/>').replace(/^/, '<p>').replace(/$/, '</p>'),
        }} />

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-10 pt-6 border-t border-stone-200">
            <Tag size={15} className="text-stone-400" />
            {post.tags.map((tag) => (
              <span key={tag} className="bg-stone-100 text-stone-600 text-sm px-3 py-1 rounded-full border border-stone-200">{tag}</span>
            ))}
          </div>
        )}

        {(canEdit || canDelete) && (
          <div className="flex items-center gap-3 mt-10 pt-6 border-t border-stone-200">
            {canEdit && (
              <Link href={`/blog/edit/${post._id}`} className="btn-primary text-sm">
                <Edit size={15} /> Edit Post
              </Link>
            )}
            {canDelete && (
              <button onClick={handleDelete} disabled={deleting} className="btn-danger text-sm">
                <Trash2 size={15} /> {deleting ? 'Deleting...' : 'Delete'}
              </button>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
