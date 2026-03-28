'use client';
import { useState, useEffect } from 'react';
import HistoryList from '@/components/HistoryList';

interface DebateSummary {
  _id: string;
  topic: string;
  status: string;
  roles: { ai1: { name: string }; ai2: { name: string } };
  judgeRole: { name: string };
  createdAt: string;
  verdict?: { content: string };
  evaluation?: { content: string };
}

export default function HistoryPage() {
  const [debates, setDebates] = useState<DebateSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/history')
      .then((r) => r.json())
      .then((data) => { setDebates(Array.isArray(data) ? data : []); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">판결 히스토리</h1>
      {loading ? (
        <p className="text-gray-400 text-center py-10">불러오는 중...</p>
      ) : debates.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-5xl mb-4">⚖️</p>
          <p>아직 참여한 논쟁이 없습니다.</p>
        </div>
      ) : (
        <HistoryList debates={debates} />
      )}
    </div>
  );
}
