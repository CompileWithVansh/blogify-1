'use client';
import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { postsAPI, CATEGORIES } from '@/lib/api';
import PostCard from '@/components/PostCard';
import { Search, Filter, BookOpen } from 'lucide-react';

function BlogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || 'all';
  const search   = searchParams.get('search') || '';
  const page     = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (search) params.set('search', search);
    params.set('page', page);
    params.set('limit', 9);

    postsAPI.getAll('?' + params.toString())
      .then((d) => { setPosts(d.data || []); setPagination(d.pagination || {}); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, search, page]);

  function updateParam(key, value) {
    const p = new URLSearchParams(searchParams.toString());
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    router.push('/blog?' + p.toString());
  }

  return (
    <div className="min-h-screen">
      <div className="bg-white border-b border-stone-200">
        <div className="section py-10">
          <h1 className="text-4xl font-bold text-stone-900 mb-1">The Blog</h1>
          <p className="text-stone-500">{pagination.total || 0} articles published</p>
        </div>
      </div>

      <div className="section py-8">
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <form className="flex-1 relative" onSubmit={(e) => { e.preventDefault(); updateParam('search', e.target.search.value); }}>
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input name="search" defaultValue={search} placeholder="Search posts..." className="input pl-10" />
          </form>
          <div className="relative">
            <Filter size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <select value={category} onChange={(e) => updateParam('category', e.target.value)} className="input pl-9 min-w-[160px] appearance-none cursor-pointer">
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <div key={i} className="card h-72 animate-pulse bg-stone-100" />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-stone-200 rounded-3xl">
            <BookOpen size={40} className="mx-auto mb-4 text-stone-300" />
            <p className="text-stone-500">No posts found.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => <PostCard key={post._id} post={post} />)}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {[...Array(pagination.pages)].map((_, i) => (
              <button key={i} onClick={() => updateParam('page', i + 1)}
                className={`w-10 h-10 rounded-xl text-sm font-semibold transition ${page === i + 1 ? 'bg-indigo-600 text-white' : 'btn-secondary p-0'}`}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen">
        <div className="bg-white border-b border-stone-200">
          <div className="section py-10">
            <h1 className="text-4xl font-bold text-stone-900 mb-1">The Blog</h1>
          </div>
        </div>
        <div className="section py-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <div key={i} className="card h-72 animate-pulse bg-stone-100" />)}
          </div>
        </div>
      </div>
    }>
      <BlogContent />
    </Suspense>
  );
}
