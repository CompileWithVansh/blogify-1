'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { authAPI } from '@/lib/api';
import { getAvatar, randomSeed } from '@/lib/avatar';
import { toast } from 'sonner';
import { RefreshCw, Check, Loader2, Pencil, X } from 'lucide-react';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [currentAvatar, setCurrentAvatar] = useState('');
  const [previews, setPreviews]           = useState([]);
  const [saving, setSaving]               = useState(false);

  const [bio, setBio]           = useState('');
  const [editingBio, setEditingBio] = useState(false);
  const [savingBio, setSavingBio]   = useState(false);

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user) {
      setCurrentAvatar(user.avatar || getAvatar(user.name));
      setBio(user.bio || '');
      generatePreviews();
    }
  }, [user, loading]);

  function generatePreviews() {
    setPreviews(Array.from({ length: 6 }, () => getAvatar(randomSeed())));
  }

  async function handleSaveAvatar(url) {
    setSaving(true);
    try {
      await authAPI.updateAvatar(url);
      setCurrentAvatar(url);
      toast.success('Avatar updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveBio() {
    setSavingBio(true);
    try {
      await authAPI.updateProfile(bio);
      setEditingBio(false);
      toast.success('Bio updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingBio(false);
    }
  }

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-white border-b border-stone-200">
        <div className="section py-8">
          <h1 className="text-2xl font-bold text-stone-900">My Profile</h1>
          <p className="text-stone-500 text-sm mt-1">Manage your account, bio and avatar</p>
        </div>
      </div>

      <div className="section py-8 max-w-2xl space-y-6">

        {/* ── Profile card ── */}
        <div className="card p-8">
          <h2 className="font-semibold text-stone-900 mb-6">Profile Info</h2>
          <div className="flex items-start gap-6">
            <img
              src={currentAvatar}
              alt="Your avatar"
              className="w-20 h-20 rounded-2xl border-4 border-indigo-100 bg-indigo-50 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-stone-900 text-xl">{user.name}</p>
              <p className="text-stone-400 text-sm mb-3">{user.email}</p>

              {/* Bio / tagline */}
              {editingBio ? (
                <div className="flex items-center gap-2">
                  <input
                    value={bio}
                    onChange={(e) => setBio(e.target.value.slice(0, 60))}
                    placeholder="e.g. Tech enthusiast · Student at XYZ"
                    className="input text-sm py-2 flex-1"
                    autoFocus
                  />
                  <span className="text-xs text-stone-400 shrink-0">{bio.length}/60</span>
                  <button onClick={handleSaveBio} disabled={savingBio}
                    className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                    {savingBio ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  </button>
                  <button onClick={() => { setEditingBio(false); setBio(user.bio || ''); }}
                    className="p-2 bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className={`text-sm px-3 py-1 rounded-full font-medium border ${
                    user.role === 'admin'
                      ? 'bg-red-50 text-red-700 border-red-100'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                  }`}>
                    {user.role === 'admin' ? '👑 Admin' : bio || '✍️ Writer'}
                  </span>
                  <button onClick={() => setEditingBio(true)}
                    className="p-1.5 text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    title="Edit your tagline">
                    <Pencil size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Avatar picker ── */}
        <div className="card p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-stone-900">Pick a New Avatar</h2>
            <button onClick={generatePreviews} className="btn-secondary text-sm py-2">
              <RefreshCw size={14} /> Regenerate
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {previews.map((url, i) => (
              <button key={i} onClick={() => handleSaveAvatar(url)} disabled={saving}
                className="relative group" title="Click to use this avatar">
                <img
                  src={url}
                  alt={`Avatar ${i + 1}`}
                  className={`w-full aspect-square rounded-2xl border-4 transition-all bg-indigo-50
                    ${currentAvatar === url
                      ? 'border-indigo-500 scale-105'
                      : 'border-stone-200 hover:border-indigo-300 hover:scale-105'}`}
                />
                {currentAvatar === url && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                    <Check size={11} className="text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
          <p className="text-xs text-stone-400 mt-4 text-center">
            Click any avatar to apply · Regenerate for more options
          </p>
        </div>

      </div>
    </div>
  );
}
