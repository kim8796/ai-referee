'use client';
import { useState } from 'react';

interface Props {
  onSubmit: (content: string) => Promise<void>;
}

export default function VerdictForm({ onSubmit }: Props) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) { setError('판결 내용을 입력해주세요.'); return; }
    setError('');
    setLoading(true);
    try {
      await onSubmit(content.trim());
    } catch {
      setError('판결 제출 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10 bg-gray-900 border border-gray-700 rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-2">⚖️ 당신의 판결</h2>
      <p className="text-gray-400 text-sm mb-4">위 논쟁을 보고 판결을 내려주세요. AI 판사가 당신의 판결을 평가합니다.</p>
      {loading ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-3">🏛️</div>
          <p className="text-gray-400">판사가 평가 중입니다...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <textarea
            rows={4}
            placeholder="판결 이유와 결론을 자유롭게 작성해주세요..."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors resize-none mb-3"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 py-3 rounded-xl font-semibold transition-colors"
          >
            판결 제출하기
          </button>
        </form>
      )}
    </div>
  );
}
