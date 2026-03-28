import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import Debate from '@/models/Debate';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const { debateId, content } = await req.json();
    if (!debateId || !content) {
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

    if (debate.status !== 'awaiting_verdict') {
      return NextResponse.json({ error: '판결을 제출할 수 없는 상태입니다.' }, { status: 400 });
    }

    debate.verdict = { content, createdAt: new Date() };
    debate.status = 'evaluating';
    await debate.save();

    return NextResponse.json({ message: '판결이 제출되었습니다.' });
  } catch {
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
