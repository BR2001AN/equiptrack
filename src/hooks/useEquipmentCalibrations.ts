import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

export const useEquipmentCalibrations = (equipmentId?: string, status?: 'pass' | 'fail') => {
  const calibrations = useLiveQuery(async () => {
    if (equipmentId && status) {
      return db.calibrations
        .where('equipmentId')
        .equals(equipmentId)
        .and(calibration => calibration.status === status)
        .reverse()
        .sortBy('datePerformed');
    } else if (equipmentId) {
      return db.calibrations
        .where('equipmentId')
        .equals(equipmentId)
        .reverse()
        .sortBy('datePerformed');
    } else if (status) {
      return db.calibrations
        .where('status')
        .equals(status)
        .reverse()
        .sortBy('datePerformed');
    } else {
      return db.calibrations.reverse().sortBy('datePerformed');
    }
  });

  return { calibrations: calibrations || [] };
};