import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

export const useEquipmentServices = (equipmentId?: string) => {
  const services = useLiveQuery(() => {
    if (equipmentId) {
      return db.services
        .where('equipmentId')
        .equals(equipmentId)
        .reverse()
        .sortBy('datePerformed');
    }
    return db.services.reverse().sortBy('datePerformed');
  });

  return { services: services || [] };
};