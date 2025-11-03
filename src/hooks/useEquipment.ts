import { useState } from 'react';
import { Equipment } from '@/types/equipment';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';

export const useEquipment = () => {
  const equipment = useLiveQuery(() => db.equipment.toArray());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addEquipment = async (equipmentData: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    setLoading(true);
    setError(null);
    
    try {
      // Check if equipment name already exists
      const existingEquipmentByName = await db.getEquipmentByName(equipmentData.equipmentName);
      if (existingEquipmentByName) {
        throw new Error(`Equipment with name "${equipmentData.equipmentName}" already exists`);
      }

      // Check if equipment ID already exists
      const isIdUnique = await db.isEquipmentIdUnique(equipmentData.equipmentId);
      if (!isIdUnique) {
        throw new Error(`Equipment with ID "${equipmentData.equipmentId}" already exists`);
      }

      const now = new Date();
      const equipment: Equipment = {
        ...equipmentData,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      await db.equipment.add(equipment);
      return equipment;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add equipment');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateEquipment = async (id: string, updates: Partial<Equipment>) => {
    setLoading(true);
    setError(null);
    
    try {
      // If updating equipment name, check for duplicates
      if (updates.equipmentName) {
        const existingEquipment = await db.getEquipmentByName(updates.equipmentName);
        if (existingEquipment && existingEquipment.id !== id) {
          throw new Error(`Equipment with name "${updates.equipmentName}" already exists`);
        }
      }

      // If updating equipment ID, check for duplicates
      if (updates.equipmentId) {
        const isIdUnique = await db.isEquipmentIdUnique(updates.equipmentId, id);
        if (!isIdUnique) {
          throw new Error(`Equipment with ID "${updates.equipmentId}" already exists`);
        }
      }

      await db.equipment.update(id, {
        ...updates,
        updatedAt: new Date(),
      });
      await db.updateEquipmentStatus(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update equipment');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteEquipment = async (id: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await db.equipment.delete(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete equipment');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getEquipmentById = async (id: string): Promise<Equipment | undefined> => {
    return db.equipment.get(id);
  };

  const getEquipmentByName = async (name: string): Promise<Equipment | undefined> => {
    return db.getEquipmentByName(name);
  };

  const searchEquipment = async (searchTerm: string): Promise<Equipment[]> => {
    return db.searchEquipmentByName(searchTerm);
  };

  return {
    equipment: equipment || [],
    loading,
    error,
    addEquipment,
    updateEquipment,
    deleteEquipment,
    getEquipmentById,
    getEquipmentByName,
    searchEquipment,
  };
};