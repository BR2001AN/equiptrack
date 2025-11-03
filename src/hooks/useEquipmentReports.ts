import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

export const useEquipmentReports = (equipmentId?: string) => {
  const reports = useLiveQuery(() => {
    if (equipmentId) {
      return db.reports
        .where('equipmentId')
        .equals(equipmentId)
        .reverse()
        .sortBy('reportDate');
    }
    return db.reports.reverse().sortBy('reportDate');
  });

  return { reports: reports || [] };
};