import { Equipment } from '@/types/equipment';
import { EquipmentCardContainer } from './EquipmentCardContainer';
import { Wrench } from 'lucide-react';

interface EquipmentGridProps {
  equipment: Equipment[];
  onEdit: (equipment: Equipment) => void;
  onView: (equipment: Equipment) => void;
  onReport: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
  onCalibrate?: (equipment: Equipment) => void;
  onService?: (equipment: Equipment) => void;
}

export const EquipmentGrid: React.FC<EquipmentGridProps> = ({
  equipment,
  onEdit,
  onView,
  onReport,
  onDelete,
  onCalibrate,
  onService,
}) => {
  if (equipment.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Wrench className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No equipment found</h3>
        <p className="text-gray-600">No equipment matches your current filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {equipment.map((item) => (
        <EquipmentCardContainer
          key={item.id}
          equipment={item}
          onEdit={onEdit}
          onView={onView}
          onReport={onReport}
          onDelete={onDelete}
          onCalibrate={onCalibrate}
          onService={onService}
        />
      ))}
    </div>
  );
};