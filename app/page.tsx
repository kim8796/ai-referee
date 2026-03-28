'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import RoleSelector from '@/components/RoleSelector';

interface Role {
  _id: string;
  name: string;
  type: 'debater' | 'judge';
  description: string;
  icon?: string;
}

export default function HomePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedAi1, setSelectedAi1] = useState<string>('');
  const [selectedAi2, setSelectedAi2] = useState<string>('');
  const [selectedJudge, setSelectedJudge] = useState<string>('');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/roles').then((r) => r.json()).then(setRoles);
  }, []);

  const debaters = roles.filter((r) => r.type === 'debater');
  const judges = roles.filter((r) => r.type === 'judge');

  async function handleStart() {
    if (!session) { router.push('/auth/signin'); return; }
    if (!selectedAi1 || !selectedAi2 || !selectedJudge || !topic.trim()) {
      setError('모든 항목을 선택하고 주제를 입력해주세요.');
      return;
    }
    if (selectedAi1 === selectedAi2) {
      setError('두 논쟁 역할은 서로 달라야 합니다.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/debate/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), ai1RoleId: selectedAi1, ai2RoleId: selectedAi2, judgeRoleId: selectedJudge }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push(`/debate/${data.debateId}`);
    } catch {
      setError('오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">⚖️ AI Referee</h1>
        <p className="text-gray-400 text-lg">AI 간의 논쟁을 보고, 당신이 판결하세요</p>
        <p className="text-gray-500 text-sm mt-2">AI 판사가 당신의 판결을 평가합니다</p>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-6">⚖️</div>
          <p className="text-xl font-semibold mb-2">논쟁을 생성하는 중...</p>
          <p className="text-gray-400">AI들이 열띤 논쟁을 준비하고 있습니다. 잠시만 기다려주세요.</p>
          <div className="mt-6 flex justify-center gap-1">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mb-8">
            <label className="block text-lg font-semibold mb-3">논쟁 주제</label>
            <input
              type="text"
              placeholder="예: 사형제도는 폐지되어야 한다"
              className="w-full bg-gray-900 border border-gray-700 rounded-xl px-5 py-4 text-lg focus:outline-none focus:border-indigo-500 transition-colors"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">논쟁 역할 선택 (각 1개씩)</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-400 mb-3">첫 번째 논쟁자</p>
                <RoleSelector
                  roles={debaters}
                  selected={selectedAi1}
                  onSelect={setSelectedAi1}
                  disabledId={selectedAi2}
                />
              </div>
              <div>
                <p className="text-sm text-gray-400 mb-3">두 번째 논쟁자</p>
                <RoleSelector
                  roles={debaters}
                  selected={selectedAi2}
                  onSelect={setSelectedAi2}
                  disabledId={selectedAi1}
                />
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">판사 역할 선택</h2>
            <RoleSelector roles={judges} selected={selectedJudge} onSelect={setSelectedJudge} />
          </div>

          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          <button
            onClick={handleStart}
            className="w-full bg-indigo-600 hover:bg-indigo-500 py-4 rounded-xl text-lg font-semibold transition-colors"
          >
            {session ? '논쟁 시작하기' : '로그인하고 시작하기'}
          </button>
        </>
      )}
    </div>
  );
}
