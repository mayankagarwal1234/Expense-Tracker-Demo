import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Expense from '@/models/Expense';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const sort = searchParams.get('sort');

    const filter: any = {};
    if (category && category !== 'All') {
      filter.category = category;
    }

    const sortOptions: any = {};
    if (sort === 'date_asc') {
      sortOptions.date = 1; // Oldest first
    } else {
      sortOptions.date = -1; // Default to newest first (date_desc)
    }

    const expenses = await Expense.find(filter).sort(sortOptions).exec();

    return NextResponse.json({ success: true, data: expenses }, { status: 200 });
  } catch (error) {
    console.error('Error in GET /api/expenses:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch expenses' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { amount, category, description, date, idempotencyKey } = body;

    // Basic Validation
    if (amount === undefined || amount <= 0) {
      return NextResponse.json({ success: false, error: 'Amount must be greater than 0' }, { status: 400 });
    }
    if (!category || !description || !date) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Check for idempotency to prevent duplicates from retries
    if (idempotencyKey) {
      const existingExpense = await Expense.findOne({ idempotencyKey });
      if (existingExpense) {
        // Return existing created resource if this is a retry
        return NextResponse.json({ success: true, data: existingExpense }, { status: 200 });
      }
    }

    const expense = await Expense.create({
      amount,
      category,
      description,
      date: new Date(date),
      idempotencyKey,
    });

    return NextResponse.json({ success: true, data: expense }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/expenses:', error);
    return NextResponse.json({ success: false, error: 'Failed to create expense' }, { status: 500 });
  }
}
