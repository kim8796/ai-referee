import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import Debate from '@/models/Debate';
import Role from '@/models/Role';
import { generateDebateMessage } from '@/lib/ai';

const ROUNDS = 5;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const { topic, ai1RoleId, ai2RoleId, judgeRoleId } = await req.json();

    if (!topic || !ai1RoleId || !ai2RoleId || !judgeRoleId) {
      return NextResponse.json({ error: '필수 정보가 누락되었습니다.' }, { status: 400 });
    }

    await connectDB();

    const [ai1Role, ai2Role, judgeRole] = await Promise.all([
      Role.findById(ai1RoleId),
      Role.findById(ai2RoleId),
      Role.findById(judgeRoleId),
    ]);

    if (!ai1Role || !ai2Role || !judgeRole) {
      return NextResponse.json({ error: '역할을 찾을 수 없습니다.' }, { status: 404 });
    }

    const userId = session.user.id;

    const debate = await Debate.create({
      userId,
      topic,
      roles: {
        ai1: { roleId: ai1Role._id, name: ai1Role.name, systemPrompt: ai1Role.systemPrompt },
        ai2: { roleId: ai2Role._id, name: ai2Role.name, systemPrompt: ai2Role.systemPrompt },
      },
      judgeRole: { roleId: judgeRole._id, name: judgeRole.name, systemPrompt: judgeRole.systemPrompt },
      messages: [],
      status: 'debating',
    });

    // Run debate rounds
    const messages: { role: 'ai1' | 'ai2'; content: string; createdAt: Date }[] = [];
    const ai1History: { role: 'user' | 'assistant'; content: string }[] = [];
    const ai2History: { role: 'user' | 'assistant'; content: string }[] = [];

    for (let round = 0; round < ROUNDS; round++) {
      // AI1 speaks
      const ai1Prompt = ai2History.length > 0
        ? ai2History[ai2History.length - 1].content
        : `주제에 대해 첫 번째 주장을 펼쳐주세요: "${topic}"`;

      const ai1Message = await generateDebateMessage(
        ai1Role.systemPrompt,
        [...ai1History, { role: 'user', content: ai1Prompt }],
        topic
      );

      messages.push({ role: 'ai1', content: ai1Message, createdAt: new Date() });
      ai1History.push({ role: 'user', content: ai1Prompt });
      ai1History.push({ role: 'assistant', content: ai1Message });
      ai2History.push({ role: 'user', content: ai1Message });

      // AI2 responds
      const ai2Message = await generateDebateMessage(
        ai2Role.systemPrompt,
        ai2History,
        topic
      );

      messages.push({ role: 'ai2', content: ai2Message, createdAt: new Date() });
      ai2History.push({ role: 'assistant', content: ai2Message });
      ai1History.push({ role: 'user', content: ai2Message });
    }

    debate.messages = messages;
    debate.status = 'awaiting_verdict';
    await debate.save();

    return NextResponse.json({ debateId: debate._id.toString() }, { status: 201 });
  } catch (error) {
    console.error('Debate start error:', error);
    return NextResponse.json({ error: '논쟁 생성 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
