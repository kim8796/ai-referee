import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const MODEL = 'gpt-4o-mini';

export async function generateDebateMessage(
  systemPrompt: string,
  conversationHistory: { role: 'user' | 'assistant'; content: string }[],
  topic: string
): Promise<string> {
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: 'system',
      content: `${systemPrompt}\n\n논쟁 주제: "${topic}"\n\n상대방의 주장에 반박하면서 당신의 입장을 주장하세요.`,
    },
    ...conversationHistory,
  ];

  const completion = await openai.chat.completions.create({
    model: MODEL,
    messages,
    max_tokens: 300,
    temperature: 0.8,
  });

  return completion.choices[0].message.content ?? '';
}

export async function generateEvaluation(
  judgeSystemPrompt: string,
  topic: string,
  debateMessages: { role: string; name: string; content: string }[],
  userVerdict: string
): Promise<string> {
  const debateTranscript = debateMessages
    .map((m) => `[${m.name}]: ${m.content}`)
    .join('\n\n');

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: 'system',
      content: judgeSystemPrompt,
    },
    {
      role: 'user',
      content: `논쟁 주제: "${topic}"\n\n=== 논쟁 전문 ===\n${debateTranscript}\n\n=== 사용자의 판결 ===\n${userVerdict}\n\n위 논쟁을 보고 사용자가 내린 판결을 평가해주세요.`,
    },
  ];

  const completion = await openai.chat.completions.create({
    model: MODEL,
    messages,
    max_tokens: 500,
    temperature: 0.7,
  });

  return completion.choices[0].message.content ?? '';
}
