import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import Debate from '@/models/Debate';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    await connectDB();
    const userId = session.user.id;
    const debates = await Debate.find({ userId })
      .sort({ createdAt: -1 })
      .select('topic status roles judgeRole createdAt verdict evaluation');

    return NextResponse.json(debates);
  } catch {
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
