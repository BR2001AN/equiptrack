import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { EquipmentStatus } from '@/types/equipment';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getStatusColor = (status: EquipmentStatus): string => {
  const colors = {
    good: 'bg-green-100 text-green-800',
    faulty: 'bg-red-100 text-red-800',
    due_calibration: 'bg-orange-100 text-orange-800',
    due_service: 'bg-yellow-100 text-yellow-800',
  };
  return colors[status];
};

export const getStatusText = (status: EquipmentStatus): string => {
  const texts = {
    good: 'Good Condition',
    faulty: 'Faulty',
    due_calibration: 'Due Calibration',
    due_service: 'Due Service',
  };
  return texts[status];
};

export const isDueSoon = (date: Date, days: number = 30): boolean => {
  const now = new Date();
  const dueDate = new Date(date);
  const diffTime = dueDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= days && diffDays > 0;
};

export const isOverdue = (date: Date): boolean => {
  return new Date(date) < new Date();
};

// NEW: Calculate exact days until due
export const calculateDaysUntilDue = (date: Date): number => {
  const now = new Date();
  const dueDate = new Date(date);
  const diffTime = dueDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

// New utility for equipment name validation
export const validateEquipmentName = (name: string): { isValid: boolean; message: string } => {
  if (!name || name.trim().length === 0) {
    return { isValid: false, message: 'Equipment name is required' };
  }
  if (name.length < 2) {
    return { isValid: false, message: 'Equipment name must be at least 2 characters long' };
  }
  if (name.length > 50) {
    return { isValid: false, message: 'Equipment name must be less than 50 characters' };
  }
  return { isValid: true, message: '' };
};

