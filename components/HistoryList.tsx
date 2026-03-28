import Link from 'next/link';

interface DebateSummary {
  _id: string;
  topic: string;
  status: string;
  roles: { ai1: { name: string }; ai2: { name: string } };
  judgeRole: { name: string };
  createdAt: string;
}

const STATUS_LABEL: Record<string, string> = {
  debating: '논쟁 중',
  awaiting_verdict: '판결 대기',
  evaluating: '평가 중',
  completed: '완료',
};

export default function HistoryList({ debates }: { debates: DebateSummary[] }) {
  return (
    <div className="space-y-3">
      {debates.map((d) => (
        <Link key={d._id} href={`/debate/${d._id}`}>
          <div className="bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-5 transition-colors cursor-pointer">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{d.topic}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {d.roles.ai1.name} vs {d.roles.ai2.name}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">판사: {d.judgeRole.name}</p>
              </div>
              <div className="text-right shrink-0">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  d.status === 'completed' ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-400'
                }`}>
                  {STATUS_LABEL[d.status] ?? d.status}
                </span>
                <p className="text-xs text-gray-600 mt-2">
                  {new Date(d.createdAt).toLocaleDateString('ko-KR')}
                </p>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
