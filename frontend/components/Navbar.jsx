'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { Feather, BookOpen, LayoutDashboard, PenLine, Menu, X, Shield } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { getAvatar } from '@/lib/avatar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router   = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); router.push('/'); };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-stone-200">
      <div className="section h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Feather size={16} className="text-white" />
          </div><span>Blog<span className="text-indigo-600">ify</span></span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-2">
          <Link href="/blog" className={cn('flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-xl transition', pathname.startsWith('/blog') ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100')}>
            <BookOpen size={15} /> Blog
          </Link>

          {user ? (
            <>
              <Link href="/dashboard" className={cn('flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-xl transition', pathname === '/dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-stone-600 hover:bg-stone-100')}>
                <LayoutDashboard size={15} /> Dashboard
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className={cn('flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-xl transition', pathname === '/admin' ? 'bg-red-50 text-red-700' : 'text-stone-600 hover:bg-stone-100')}>
                  <Shield size={15} /> Admin
                </Link>
              )}
              <Link href="/blog/create" className="btn-primary text-sm py-2">
                <PenLine size={14} /> Write
              </Link>
              <div className="flex items-center gap-2 ml-2">
                <Link href="/profile" title="My Profile">
                  <img
                    src={getAvatar(user.name)}
                    alt={user.name}
                    width={36}
                    height={36}
                    className="w-9 h-9 rounded-full border-2 border-indigo-200 bg-indigo-50 hover:border-indigo-400 transition-all cursor-pointer"
                  />
                </Link>
                <button onClick={handleLogout} className="text-sm text-stone-500 hover:text-red-500 transition">Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-stone-600 hover:text-indigo-600 px-3 py-2">Sign In</Link>
              <Link href="/register" className="btn-primary text-sm py-2">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t bg-white px-4 py-4 space-y-2">
          <Link href="/blog" className="block px-3 py-2 text-sm font-medium rounded-xl hover:bg-stone-100" onClick={() => setOpen(false)}>Blog</Link>
          {user ? (
            <>
              <Link href="/dashboard" className="block px-3 py-2 text-sm font-medium rounded-xl hover:bg-stone-100" onClick={() => setOpen(false)}>Dashboard</Link>
              {user.role === 'admin' && <Link href="/admin" className="block px-3 py-2 text-sm font-medium rounded-xl hover:bg-stone-100" onClick={() => setOpen(false)}>Admin Panel</Link>}
              <Link href="/blog/create" className="block px-3 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50 rounded-xl" onClick={() => setOpen(false)}>Write a Post</Link>
              <button onClick={() => { handleLogout(); setOpen(false); }} className="block w-full text-left px-3 py-2 text-sm text-red-500 rounded-xl hover:bg-red-50">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="block px-3 py-2 text-sm font-medium rounded-xl hover:bg-stone-100" onClick={() => setOpen(false)}>Sign In</Link>
              <Link href="/register" className="block px-3 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50 rounded-xl" onClick={() => setOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
