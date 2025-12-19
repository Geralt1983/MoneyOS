import { NextResponse } from 'next/server';
import { getAccounts } from '@/lib/db';

export async function GET() {
  try {
    const accounts = await getAccounts();
    return NextResponse.json(accounts);
  } catch (error) {
    console.error('Error getting accounts:', error);
    return NextResponse.json(
      { error: 'Failed to get accounts' },
      { status: 500 }
    );
  }
}
