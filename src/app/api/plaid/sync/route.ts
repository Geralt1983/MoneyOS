import { NextResponse } from 'next/server';
import { refreshAllItems } from '@/lib/plaid';

export async function POST() {
  try {
    await refreshAllItems();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error syncing:', error);
    return NextResponse.json(
      { error: 'Failed to sync' },
      { status: 500 }
    );
  }
}
