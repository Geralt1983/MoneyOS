import { NextRequest, NextResponse } from 'next/server';
import { getCategories, createCategory, updateCategory, getCategorySpending } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');

    const categories = await getCategories();

    if (month) {
      const spending = await getCategorySpending(month);
      const spendingMap = new Map(spending.map((s) => [s.categoryId, s.spent]));

      const categoriesWithSpending = categories.map((cat) => ({
        ...cat,
        spent: spendingMap.get(cat.id) || 0,
      }));

      return NextResponse.json(categoriesWithSpending);
    }

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error getting categories:', error);
    return NextResponse.json(
      { error: 'Failed to get categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const category = await createCategory({
      name: body.name,
      icon: body.icon || '📦',
      color: body.color || '#6b7280',
      budget: body.budget || null,
      isSystem: false,
      parentId: body.parentId || null,
    });
    return NextResponse.json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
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
        { error: 'Category ID is required' },
        { status: 400 }
      );
    }

    const category = await updateCategory(id, updates);
    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}
