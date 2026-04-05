import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/db';
import { AppError } from '../middlewares/error';

export const createRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authReq = req as AuthRequest;
  try {
    const { amount, type, category, notes, date } = authReq.body;
    
    const record = await prisma.record.create({
      data: {
        amount: Number(amount),
        type,
        category,
        notes: notes || null,
        date: date ? new Date(date) : new Date(),
        userId: authReq.user!.userId,
      },
    });

    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

export const getRecords = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authReq = req as AuthRequest;
  try {
    const { type, category } = req.query;
    const userId = authReq.user!.userId;
    
    // Build query filters (Advanced Filtering + User-Specific Isolation)
    const filters: any = { userId }; // Always isolate by user
    if (type) filters.type = String(type).toUpperCase();
    if (category) filters.category = { contains: String(category) };

    const records = await prisma.record.findMany({
      where: filters,
      orderBy: { date: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.json(records);
  } catch (error) {
    next(error);
  }
};

export const updateRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authReq = req as AuthRequest;
  try {
    const { id } = req.params;
    const { amount, type, category, notes, date } = req.body;
    const userId = authReq.user!.userId;
    
    // Find record ensuring it belongs to the current user (Security Check)
    const existing = await prisma.record.findFirst({
      where: { id: id as string, userId }
    });

    if (!existing) {
       return next(new AppError('Record not found or access denied', 404));
    }

    const updated = await prisma.record.update({
      where: { id: id as string },
      data: {
        amount: amount !== undefined ? Number(amount) : undefined,
        type: type !== undefined ? type : undefined,
        category: category !== undefined ? category : undefined,
        notes: notes !== undefined ? notes : undefined,
        date: date ? new Date(date) : undefined,
      },
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authReq = req as AuthRequest;
  try {
    const { id } = req.params;
    const userId = authReq.user!.userId;

    // Security: Only delete if ID matches and record belongs to user
    const existing = await prisma.record.findFirst({
      where: { id: id as string, userId }
    });

    if (!existing) {
       return next(new AppError('Record not found or access denied', 404));
    }

    await prisma.record.delete({ where: { id: id as string } });
    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getDashboardSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authReq = req as AuthRequest;
  try {
    const userId = authReq.user!.userId;

    // 1. Optimized Aggregate for Totals (Personal Data)
    const incomeAggregate = await prisma.record.aggregate({
      _sum: { amount: true },
      where: { userId, type: 'INCOME' }
    });

    const expenseAggregate = await prisma.record.aggregate({
      _sum: { amount: true },
      where: { userId, type: 'EXPENSE' }
    });

    const totalIncome = incomeAggregate._sum.amount || 0;
    const totalExpense = expenseAggregate._sum.amount || 0;
    const netBalance = totalIncome - totalExpense;

    // 2. Optimized Category Totals (Personal Data)
    const categoryAggregates = await prisma.record.groupBy({
      by: ['category'],
      where: { userId },
      _sum: { amount: true }
    });

    const categoryTotals = categoryAggregates.reduce((acc, curr) => {
      acc[curr.category] = curr._sum.amount || 0;
      return acc;
    }, {} as Record<string, number>);

    res.json({
      totalIncome,
      totalExpense,
      netBalance,
      categoryTotals
    });
  } catch (error) {
    next(error);
  }
};
