import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Role from '@/models/Role';

export async function GET() {
  try {
    await connectDB();
    const roles = await Role.find({ isActive: true });
    return NextResponse.json(roles);
  } catch {
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
