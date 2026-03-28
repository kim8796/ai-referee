interface Message {
  role: 'ai1' | 'ai2';
  content: string;
}

interface Props {
  messages: Message[];
  ai1Name: string;
  ai2Name: string;
}

export default function DebateArena({ messages, ai1Name, ai2Name }: Props) {
  return (
    <div className="space-y-4">
      {messages.map((msg, i) => {
        const isAi1 = msg.role === 'ai1';
        return (
          <div key={i} className={`flex ${isAi1 ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[80%] rounded-2xl px-5 py-4 ${
              isAi1
                ? 'bg-blue-900/40 border border-blue-700/50'
                : 'bg-red-900/40 border border-red-700/50'
            }`}>
              <p className={`text-xs font-semibold mb-2 ${isAi1 ? 'text-blue-400' : 'text-red-400'}`}>
                {isAi1 ? ai1Name : ai2Name}
              </p>
              <p className="text-sm leading-relaxed">{msg.content}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
