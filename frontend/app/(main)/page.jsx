'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { postsAPI } from '@/lib/api';
import PostCard from '@/components/PostCard';
import { BookOpen, PenLine, Feather } from 'lucide-react';

export default function HomePage() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    postsAPI.getAll('?limit=6').then((d) => setPosts(d.data || [])).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white py-28 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Write. Share. <span className="text-indigo-300">Inspire.</span>
          </h1>
          <p className="text-lg text-white/70 mb-10 max-w-xl mx-auto">
            A modern blog platform built with MERN stack. Read great articles, share your ideas.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/blog" className="inline-flex items-center gap-2 bg-white text-indigo-700 font-semibold px-8 py-4 rounded-2xl hover:bg-indigo-50 transition shadow-lg">
              <BookOpen size={18} /> Start Reading
            </Link>
            <Link href="/register" className="inline-flex items-center gap-2 bg-white/10 border border-white/30 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/20 transition">
              <PenLine size={18} /> Start Writing — Free
            </Link>
          </div>
        </div>
      </section>

      {/* Recent posts */}
      <section className="section py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-stone-900">Recent Posts</h2>
          <Link href="/blog" className="text-indigo-600 hover:underline text-sm font-medium">View all →</Link>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-stone-200 rounded-3xl">
            <Feather size={40} className="mx-auto mb-4 text-stone-300" />
            <p className="text-stone-500 mb-4">No posts yet. Be the first to write!</p>
            <Link href="/register" className="btn-primary">Create Account</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => <PostCard key={post._id} post={post} />)}
          </div>
        )}
      </section>
    </div>
  );
}
