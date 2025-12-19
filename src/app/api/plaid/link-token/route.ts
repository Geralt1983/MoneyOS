import { NextResponse } from 'next/server';
import { createLinkToken } from '@/lib/plaid';

export async function POST() {
  try {
    // In a real app, you'd get the user ID from the session
    const userId = 'user-1';
    const linkToken = await createLinkToken(userId);

    return NextResponse.json({ linkToken });
  } catch (error) {
    console.error('Error creating link token:', error);
    return NextResponse.json(
      { error: 'Failed to create link token' },
      { status: 500 }
    );
  }
}
