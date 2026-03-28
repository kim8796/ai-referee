'use client';
import { useEffect, useState, use } from 'react';
import DebateArena from '@/components/DebateArena';
import VerdictForm from '@/components/VerdictForm';
import EvaluationResult from '@/components/EvaluationResult';

interface DebateData {
  _id: string;
  topic: string;
  roles: {
    ai1: { name: string };
    ai2: { name: string };
  };
  judgeRole: { name: string };
  messages: { role: 'ai1' | 'ai2'; content: string; createdAt: string }[];
  status: 'debating' | 'awaiting_verdict' | 'evaluating' | 'completed';
  verdict?: { content: string };
  evaluation?: { content: string };
}

async function fetchDebateData(id: string): Promise<DebateData> {
  const res = await fetch(`/api/debate/${id}`);
  if (!res.ok) {
    throw new Error('논쟁을 불러올 수 없습니다.');
  }

  return res.json();
}

export default function DebatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [debate, setDebate] = useState<DebateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDebate() {
      try {
        const data = await fetchDebateData(id);
        setDebate(data);
        setError('');
      } catch {
        setError('논쟁을 불러올 수 없습니다.');
      } finally {
        setLoading(false);
      }
    }

    void loadDebate();
  }, [id]);

  async function handleVerdictSubmit(content: string) {
    const res = await fetch('/api/verdict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ debateId: id, content }),
    });
    if (!res.ok) throw new Error('판결 제출 실패');

    // Trigger evaluation
    const evalRes = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ debateId: id }),
    });
    if (!evalRes.ok) throw new Error('평가 실패');

    const data = await fetchDebateData(id);
    setDebate(data);
    setError('');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-65px)]">
        <p className="text-gray-400">불러오는 중...</p>
      </div>
    );
  }

  if (error || !debate) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-65px)]">
        <p className="text-red-400">{error || '논쟁을 찾을 수 없습니다.'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">⚖️ {debate.topic}</h1>
        <div className="flex gap-4 text-sm text-gray-400">
          <span>{debate.roles.ai1.name}</span>
          <span>vs</span>
          <span>{debate.roles.ai2.name}</span>
        </div>
      </div>

      <DebateArena
        messages={debate.messages}
        ai1Name={debate.roles.ai1.name}
        ai2Name={debate.roles.ai2.name}
      />

      {debate.status === 'awaiting_verdict' && (
        <VerdictForm onSubmit={handleVerdictSubmit} />
      )}

      {debate.status === 'evaluating' && (
        <div className="mt-8 text-center text-gray-400">
          <p>판사가 평가 중입니다...</p>
        </div>
      )}

      {debate.status === 'completed' && debate.verdict && debate.evaluation && (
        <EvaluationResult
          verdict={debate.verdict.content}
          evaluation={debate.evaluation.content}
          judgeName={debate.judgeRole.name}
        />
      )}
    </div>
  );
}
