import { Equipment } from '@/types/equipment';
import { EquipmentCard } from './EquipmentCard';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';

interface EquipmentCardContainerProps {
  equipment: Equipment;
  onView: (equipment: Equipment) => void;
  onEdit: (equipment: Equipment) => void;
  onReport: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
  onCalibrate?: (equipment: Equipment) => void;
  onService?: (equipment: Equipment) => void;
}

export const EquipmentCardContainer: React.FC<EquipmentCardContainerProps> = ({
  equipment: initialEquipment,
  onView,
  onEdit,
  onReport,
  onDelete,
}) => {
  const { equipment: allEquipment } = useEquipmentInventory();
  
  // Get the latest equipment data from the inventory hook to ensure real-time updates
  const currentEquipment = allEquipment.find(eq => eq.id === initialEquipment.id) || initialEquipment;

  return (
    <EquipmentCard
      equipment={currentEquipment}
      onView={onView}
      onEdit={onEdit}
      onReport={onReport}
      onDelete={onDelete}
    />
  );
};