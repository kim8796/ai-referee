import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import Debate from '@/models/Debate';
import { generateEvaluation } from '@/lib/ai';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const { debateId } = await req.json();
    if (!debateId) {
      return NextResponse.json({ error: '필수 정보가 누락되었습니다.' }, { status: 400 });
    }

    await connectDB();
    const debate = await Debate.findById(debateId);

    if (!debate) {
      return NextResponse.json({ error: '논쟁을 찾을 수 없습니다.' }, { status: 404 });
    }

    const userId = session.user.id;
    if (debate.userId.toString() !== userId) {
      return NextResponse.json({ error: '접근 권한이 없습니다.' }, { status: 403 });
    }

    if (debate.status !== 'evaluating' || !debate.verdict) {
      return NextResponse.json({ error: '평가할 수 없는 상태입니다.' }, { status: 400 });
    }

    const debateMessages = debate.messages.map((m: { role: string; content: string }) => ({
      role: m.role,
      name: m.role === 'ai1' ? debate.roles.ai1.name : debate.roles.ai2.name,
      content: m.content,
    }));

    const evaluationContent = await generateEvaluation(
      debate.judgeRole.systemPrompt,
      debate.topic,
      debateMessages,
      debate.verdict.content
    );

    debate.evaluation = { content: evaluationContent, createdAt: new Date() };
    debate.status = 'completed';
    await debate.save();

    return NextResponse.json({ evaluation: evaluationContent });
  } catch (error) {
    console.error('Evaluate error:', error);
    return NextResponse.json({ error: '평가 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
