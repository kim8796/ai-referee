'use client';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-white flex items-center gap-2">
          ⚖️ <span>AI Referee</span>
        </Link>
        <div className="flex items-center gap-4">
          {session ? (
            <>
              <span className="text-gray-400 text-sm">{session.user?.name}</span>
              <Link href="/history" className="text-gray-300 hover:text-white text-sm transition-colors">
                히스토리
              </Link>
              <button
                onClick={() => signOut()}
                className="text-sm bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/signin" className="text-gray-300 hover:text-white text-sm transition-colors">
                로그인
              </Link>
              <Link
                href="/auth/signup"
                className="text-sm bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg transition-colors"
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
