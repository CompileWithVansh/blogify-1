import Link from 'next/link';
import { Feather } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-stone-200 mt-auto">
      <div className="section py-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Feather size={14} className="text-white" />
            </div><span>Blog<span className="text-indigo-600">ify</span></span>
          </Link>
          <p className="text-stone-400 text-sm">© {new Date().getFullYear()} Blogify. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
