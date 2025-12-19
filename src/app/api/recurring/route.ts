import { NextRequest, NextResponse } from 'next/server';
import {
  getRecurringTransactions,
  createRecurringTransaction,
  updateRecurringTransaction,
} from '@/lib/db';

export async function GET() {
  try {
    const recurring = await getRecurringTransactions();
    return NextResponse.json(recurring);
  } catch (error) {
    console.error('Error getting recurring transactions:', error);
    return NextResponse.json(
      { error: 'Failed to get recurring transactions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const recurring = await createRecurringTransaction({
      name: body.name,
      merchantName: body.merchantName || null,
      merchantLogo: body.merchantLogo || null,
      amount: body.amount,
      frequency: body.frequency || 'monthly',
      nextDate: body.nextDate,
      categoryId: body.categoryId || null,
      accountId: body.accountId || null,
      isActive: true,
      isPaid: false,
      lastPaidDate: null,
    });
    return NextResponse.json(recurring);
  } catch (error) {
    console.error('Error creating recurring transaction:', error);
    return NextResponse.json(
      { error: 'Failed to create recurring transaction' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Recurring transaction ID is required' },
        { status: 400 }
      );
    }

    const recurring = await updateRecurringTransaction(id, updates);
    if (!recurring) {
      return NextResponse.json(
        { error: 'Recurring transaction not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(recurring);
  } catch (error) {
    console.error('Error updating recurring transaction:', error);
    return NextResponse.json(
      { error: 'Failed to update recurring transaction' },
      { status: 500 }
    );
  }
}
