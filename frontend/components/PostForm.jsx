'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { postsAPI, CATEGORIES } from '@/lib/api';
import { toast } from 'sonner';
import { ImageIcon, Loader2, Eye, EyeOff, X } from 'lucide-react';

export default function PostForm({ mode = 'create', post = null }) {
  const router = useRouter();
  const [loading, setLoading]   = useState(false);
  const [preview, setPreview]   = useState(false);
  const [content, setContent]   = useState(post?.content || '');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(post?.coverImage || '');
  const fileRef = useRef();

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.set('content', content);
    if (imageFile) fd.set('coverImage', imageFile);

    setLoading(true);
    try {
      if (mode === 'create') {
        await postsAPI.create(fd);
        toast.success('Post published! 🎉');
      } else {
        await postsAPI.update(post._id, fd);
        toast.success('Post updated!');
      }
      router.push('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="label">Title <span className="text-red-400">*</span></label>
        <input name="title" defaultValue={post?.title || ''} required placeholder="Your post title..."
          className="input text-lg font-semibold placeholder:font-normal" />
      </div>

      {/* Excerpt */}
      <div>
        <label className="label">Excerpt <span className="text-xs font-normal text-stone-400">— shown in post cards</span></label>
        <textarea name="excerpt" defaultValue={post?.excerpt || ''} rows={2}
          placeholder="Short description..." className="input resize-none" />
      </div>

      {/* Category + Tags */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Category</label>
          <select name="category" defaultValue={post?.category || 'other'} className="input">
            {CATEGORIES.filter((c) => c.value !== 'all').map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Tags <span className="text-xs font-normal text-stone-400">— comma separated</span></label>
          <input name="tags" defaultValue={post?.tags?.join(', ') || ''} placeholder="react, nextjs, webdev" className="input" />
        </div>
      </div>

      {/* Cover Image */}
      <div>
        <label className="label">Cover Image</label>
        <div className="flex gap-2">
          <button type="button" onClick={() => fileRef.current.click()}
            className="btn-secondary text-sm gap-2">
            <ImageIcon size={15} /> Upload Image
          </button>
          {imagePreview && (
            <button type="button" onClick={() => { setImageFile(null); setImagePreview(''); }}
              className="btn-secondary text-sm text-red-500 px-3">
              <X size={15} />
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
        {imagePreview && (
          <div className="mt-3 relative h-40 rounded-2xl overflow-hidden border border-stone-200">
            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* Content */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="label mb-0">Content <span className="text-red-400">*</span></label>
          <button type="button" onClick={() => setPreview(!preview)} className="text-xs text-stone-500 hover:text-indigo-600 flex items-center gap-1">
            {preview ? <><EyeOff size={13} /> Edit</> : <><Eye size={13} /> Preview</>}
          </button>
        </div>
        {preview ? (
          <div className="min-h-64 border border-stone-200 rounded-2xl p-6 bg-white blog-content overflow-auto">
            {content ? <div dangerouslySetInnerHTML={{ __html: content.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br/>').replace(/^/, '<p>').replace(/$/, '</p>') }} />
              : <p className="text-stone-400 italic">Nothing to preview...</p>}
          </div>
        ) : (
          <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={16}
            placeholder="Write your post here..." className="input resize-y font-mono text-sm leading-relaxed" />
        )}
        <div className="flex justify-between mt-1 text-xs text-stone-400">
          <span>{content.trim().split(/\s+/).filter(Boolean).length} words</span>
          <span>~{Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200))} min read</span>
        </div>
      </div>

      {/* Submit */}
      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center py-3.5">
          {loading && <Loader2 size={16} className="animate-spin" />}
          {mode === 'create' ? '🚀 Publish Post' : '💾 Save Changes'}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secondary py-3.5">Cancel</button>
      </div>
    </form>
  );
}
