import Image from 'next/image';
import { Equipment } from '@/types/equipment';
import { getStatusColor, getStatusText, formatDate, isDueSoon, isOverdue } from '@/lib/utils';
import { EquipmentModal } from './EquipmentModal';
import { 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Wrench, 
  Tag, 
  Hash, 
  Building,
  Clock,
  Edit
} from 'lucide-react';

interface EquipmentPreviewProps {
  equipment: Equipment;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (equipment: Equipment) => void;
}

export const EquipmentPreview: React.FC<EquipmentPreviewProps> = ({
  equipment,
  isOpen,
  onClose,
  onEdit,
}) => {
  const statusConfig = getStatusColor(equipment.status);
  const statusText = getStatusText(equipment.status);

  const getStatusIcon = () => {
    switch (equipment.status) {
      case 'good':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'faulty':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'due_calibration':
      case 'due_service':
        return <Wrench className="w-4 h-4 text-orange-600" />;
      default:
        return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
  };

  const isCalibrationOverdue = equipment.nextCalibrationDate && isOverdue(equipment.nextCalibrationDate);
  const isCalibrationDueSoon = equipment.nextCalibrationDate && isDueSoon(equipment.nextCalibrationDate);
  const isServiceOverdue = equipment.nextServiceDate && isOverdue(equipment.nextServiceDate);
  const isServiceDueSoon = equipment.nextServiceDate && isDueSoon(equipment.nextServiceDate);

  // Get equipment image URL - fallback to placeholder
  const equipmentImage = equipment.imageUrl || '/placeholder-equipment.png';

  return (
    <EquipmentModal
      isOpen={isOpen}
      onClose={onClose}
      title={equipment.equipmentName}
      subtitle="Equipment Details"
      size="lg"
    >
      <div className="space-y-4">
        {/* Header with Image and Basic Info */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Equipment Image */}
          <div className="relative w-full sm:w-1/3 h-40 bg-gray-100 rounded-lg overflow-hidden border">
            <Image
              src={equipmentImage}
              alt={equipment.equipmentName}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 33vw"
            />
            {/* Status Badge */}
            <div className="absolute top-2 left-2">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-white/95 backdrop-blur-sm ${statusConfig} border`}>
                {getStatusIcon()}
                <span className="ml-1">{statusText}</span>
              </span>
            </div>
          </div>

          {/* Basic Information */}
          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Tag className="w-3 h-3" />
                  <span>Model</span>
                </div>
                <p className="text-sm font-medium text-gray-900">{equipment.model}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Hash className="w-3 h-3" />
                  <span>Serial No.</span>
                </div>
                <p className="text-sm font-medium text-gray-900">{equipment.serialNumber}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Building className="w-3 h-3" />
                  <span>Department</span>
                </div>
                <p className="text-sm font-medium text-gray-900">{equipment.department}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Hash className="w-3 h-3" />
                  <span>Equipment ID</span>
                </div>
                <p className="text-sm font-medium text-gray-900">{equipment.equipmentId}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Maintenance Schedule - Compact */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Calibration */}
          <div className={`p-3 border rounded-lg ${
            isCalibrationOverdue ? 'border-red-200 bg-red-50' :
            isCalibrationDueSoon ? 'border-orange-200 bg-orange-50' :
            'border-blue-200 bg-blue-50'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className={`w-4 h-4 ${
                  isCalibrationOverdue ? 'text-red-600' :
                  isCalibrationDueSoon ? 'text-orange-600' : 'text-blue-600'
                }`} />
                <span className="text-sm font-medium text-gray-900">Calibration</span>
              </div>
              <span className="text-xs text-gray-500">
                Every {equipment.calibrationInterval} months
              </span>
            </div>
            
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Last:</span>
                <span className="text-gray-900">
                  {equipment.lastCalibrationDate 
                    ? formatDate(equipment.lastCalibrationDate)
                    : 'Never'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Next Due:</span>
                <span className={`font-medium ${
                  isCalibrationOverdue ? 'text-red-600' :
                  isCalibrationDueSoon ? 'text-orange-600' : 'text-green-600'
                }`}>
                  {equipment.nextCalibrationDate 
                    ? formatDate(equipment.nextCalibrationDate)
                    : 'Not scheduled'
                  }
                </span>
              </div>
              {isCalibrationOverdue && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Overdue</span>
                </div>
              )}
              {isCalibrationDueSoon && !isCalibrationOverdue && (
                <div className="flex items-center gap-1 text-orange-600 text-xs mt-1">
                  <Clock className="w-3 h-3" />
                  <span>Due soon</span>
                </div>
              )}
            </div>
          </div>

          {/* Service */}
          <div className={`p-3 border rounded-lg ${
            isServiceOverdue ? 'border-red-200 bg-red-50' :
            isServiceDueSoon ? 'border-orange-200 bg-orange-50' :
            'border-green-200 bg-green-50'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Wrench className={`w-4 h-4 ${
                  isServiceOverdue ? 'text-red-600' :
                  isServiceDueSoon ? 'text-orange-600' : 'text-green-600'
                }`} />
                <span className="text-sm font-medium text-gray-900">Service</span>
              </div>
              <span className="text-xs text-gray-500">
                Every {equipment.serviceInterval} months
              </span>
            </div>
            
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Last:</span>
                <span className="text-gray-900">
                  {equipment.lastServiceDate 
                    ? formatDate(equipment.lastServiceDate)
                    : 'Never'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Next Due:</span>
                <span className={`font-medium ${
                  isServiceOverdue ? 'text-red-600' :
                  isServiceDueSoon ? 'text-orange-600' : 'text-green-600'
                }`}>
                  {equipment.nextServiceDate 
                    ? formatDate(equipment.nextServiceDate)
                    : 'Not scheduled'
                  }
                </span>
              </div>
              {isServiceOverdue && (
                <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Overdue</span>
                </div>
              )}
              {isServiceDueSoon && !isServiceOverdue && (
                <div className="flex items-center gap-1 text-orange-600 text-xs mt-1">
                  <Clock className="w-3 h-3" />
                  <span>Due soon</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => onEdit(equipment)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit Equipment
          </button>
        </div>
      </div>
    </EquipmentModal>
  );
};