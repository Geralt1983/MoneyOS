import { NextRequest, NextResponse } from 'next/server';
import { getTransactions, updateTransaction, markTransactionsReviewed } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const accountId = searchParams.get('accountId') || undefined;
    const categoryId = searchParams.get('categoryId') || undefined;
    const isReviewed = searchParams.get('isReviewed');
    const limit = searchParams.get('limit');
    const offset = searchParams.get('offset');

    const transactions = await getTransactions({
      startDate,
      endDate,
      accountId,
      categoryId,
      isReviewed: isReviewed !== null ? isReviewed === 'true' : undefined,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Error getting transactions:', error);
    return NextResponse.json(
      { error: 'Failed to get transactions' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();

    // Handle bulk review
    if (body.markReviewed && Array.isArray(body.ids)) {
      await markTransactionsReviewed(body.ids);
      return NextResponse.json({ success: true });
    }

    // Handle single transaction update
    if (body.id) {
      const { id, ...updates } = body;
      const transaction = await updateTransaction(id, updates);
      if (!transaction) {
        return NextResponse.json(
          { error: 'Transaction not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(transaction);
    }

    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error updating transaction:', error);
    return NextResponse.json(
      { error: 'Failed to update transaction' },
      { status: 500 }
    );
  }
}
