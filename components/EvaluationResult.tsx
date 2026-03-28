interface Props {
  verdict: string;
  evaluation: string;
  judgeName: string;
}

export default function EvaluationResult({ verdict, evaluation, judgeName }: Props) {
  return (
    <div className="mt-10 space-y-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-3 text-indigo-400">당신의 판결</h2>
        <p className="text-sm leading-relaxed text-gray-300">{verdict}</p>
      </div>
      <div className="bg-gray-900 border border-yellow-700/50 rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-1 text-yellow-400">🏛️ {judgeName}의 평가</h2>
        <p className="text-xs text-gray-500 mb-4">AI 판사가 당신의 판결을 평가했습니다</p>
        <p className="text-sm leading-relaxed text-gray-300 whitespace-pre-wrap">{evaluation}</p>
      </div>
    </div>
  );
}
