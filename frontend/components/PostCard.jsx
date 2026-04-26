import Link from 'next/link';
import Image from 'next/image';
import { Clock, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/api';

const CATEGORY_COLORS = {
  technology: 'bg-blue-50 text-blue-700 border-blue-100',
  lifestyle:  'bg-emerald-50 text-emerald-700 border-emerald-100',
  travel:     'bg-sky-50 text-sky-700 border-sky-100',
  food:       'bg-orange-50 text-orange-700 border-orange-100',
  health:     'bg-green-50 text-green-700 border-green-100',
  business:   'bg-violet-50 text-violet-700 border-violet-100',
  education:  'bg-amber-50 text-amber-700 border-amber-100',
  other:      'bg-stone-100 text-stone-600 border-stone-200',
};

export default function PostCard({ post }) {
  return (
    <article className="card hover:-translate-y-0.5 hover:shadow-md transition-all group flex flex-col overflow-hidden">
      <Link href={`/blog/${post.slug}`} className="block relative h-48 bg-stone-100 overflow-hidden">
        {post.coverImage ? (
          <Image src={post.coverImage} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-4xl opacity-40">✍️</div>
        )}
        {post.category && (
          <span className={`absolute top-3 left-3 badge capitalize ${CATEGORY_COLORS[post.category] || CATEGORY_COLORS.other}`}>
            {post.category}
          </span>
        )}
      </Link>

      <div className="p-5 flex flex-col flex-1 gap-2">
        <Link href={`/blog/${post.slug}`}>
          <h2 className="font-bold text-stone-900 text-lg leading-snug group-hover:text-indigo-600 transition line-clamp-2">{post.title}</h2>
        </Link>
        {post.excerpt && <p className="text-stone-500 text-sm line-clamp-2">{post.excerpt}</p>}
        <div className="flex items-center gap-3 text-xs text-stone-400 mt-auto pt-3 border-t border-stone-100">
          <span className="flex items-center gap-1"><Calendar size={11} />{formatDate(post.createdAt)}</span>
          {post.readTime && <span className="flex items-center gap-1"><Clock size={11} />{post.readTime} min</span>}
          {post.author?.name && <span>by <strong className="text-stone-600">{post.author.name}</strong></span>}
        </div>
      </div>
    </article>
  );
}
