import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Equipment } from '@/types/equipment';
import { getStatusColor, getStatusText, formatDate, calculateDaysUntilDue } from '@/lib/utils';
import { 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Wrench, 
  Building, 
  Hash, 
  MoreVertical,
  Eye,
  Trash2
} from 'lucide-react';

interface EquipmentCardProps {
  equipment: Equipment;
  onView: (equipment: Equipment) => void;
  onEdit: (equipment: Equipment) => void;
  onReport: (equipment: Equipment) => void;
  onDelete: (equipment: Equipment) => void;
}

export const EquipmentCard: React.FC<EquipmentCardProps> = ({
  equipment,
  onView,
  onDelete,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const statusConfig = getStatusColor(equipment.status);
  const statusText = getStatusText(equipment.status);

  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStatusIcon = () => {
    switch (equipment.status) {
      case 'good':
        return <CheckCircle className="w-3 h-3" />;
      case 'faulty':
        return <AlertTriangle className="w-3 h-3" />;
      case 'due_calibration':
      case 'due_service':
        return <Wrench className="w-3 h-3" />;
      default:
        return <CheckCircle className="w-3 h-3" />;
    }
  };

  const getPrimaryDateInfo = () => {
    
    if (equipment.status === 'faulty') {
      return { type: 'faulty' as const, date: null };
    }
    
    const calibrationDue = equipment.nextCalibrationDate ? calculateDaysUntilDue(equipment.nextCalibrationDate) : Infinity;
    const serviceDue = equipment.nextServiceDate ? calculateDaysUntilDue(equipment.nextServiceDate) : Infinity;
    
    
    if (calibrationDue <= 0) {
      return { 
        type: 'calibration' as const, 
        date: equipment.nextCalibrationDate, 
        daysUntilDue: calibrationDue,
        lastDate: equipment.lastCalibrationDate 
      };
    }
    
    if (serviceDue <= 0) {
      return { 
        type: 'service' as const, 
        date: equipment.nextServiceDate, 
        daysUntilDue: serviceDue,
        lastDate: equipment.lastServiceDate 
      };
    }
    
    
    if (calibrationDue <= 30) {
      return { 
        type: 'calibration' as const, 
        date: equipment.nextCalibrationDate, 
        daysUntilDue: calibrationDue,
        lastDate: equipment.lastCalibrationDate 
      };
    }
    
    if (serviceDue <= 30) {
      return { 
        type: 'service' as const, 
        date: equipment.nextServiceDate, 
        daysUntilDue: serviceDue,
        lastDate: equipment.lastServiceDate 
      };
    }
    
    // Default: show whichever is due sooner
    if (calibrationDue < serviceDue) {
      return { 
        type: 'calibration' as const, 
        date: equipment.nextCalibrationDate,
        daysUntilDue: calibrationDue,
        lastDate: equipment.lastCalibrationDate 
      };
    }
    
    if (serviceDue < calibrationDue) {
      return { 
        type: 'service' as const, 
        date: equipment.nextServiceDate,
        daysUntilDue: serviceDue,
        lastDate: equipment.lastServiceDate 
      };
    }
    
    // If both dates are the same or both are infinite
    if (equipment.nextCalibrationDate) {
      return { 
        type: 'calibration' as const, 
        date: equipment.nextCalibrationDate,
        daysUntilDue: calibrationDue,
        lastDate: equipment.lastCalibrationDate 
      };
    }
    
    if (equipment.nextServiceDate) {
      return { 
        type: 'service' as const, 
        date: equipment.nextServiceDate,
        daysUntilDue: serviceDue,
        lastDate: equipment.lastServiceDate 
      };
    }
    
    return { type: 'none' as const, date: null, daysUntilDue: Infinity };
  };

  const primaryDateInfo = getPrimaryDateInfo();

  const getDateStatus = (daysUntilDue: number) => {
    if (daysUntilDue <= 0) return { color: 'text-red-600', bgColor: 'bg-red-100', text: 'Overdue' };
    if (daysUntilDue <= 7) return { color: 'text-red-600', bgColor: 'bg-red-100', text: 'Due Soon' };
    if (daysUntilDue <= 30) return { color: 'text-orange-600', bgColor: 'bg-orange-100', text: 'Due Soon' };
    return { color: 'text-green-600', bgColor: 'bg-green-100', text: 'On Track' };
  };

  const getDateIcon = (type: 'calibration' | 'service') => {
    return type === 'calibration' ? 
      <Calendar className="w-3 h-3" /> : 
      <Wrench className="w-3 h-3" />;
  };

  const handleMenuAction = (action: 'view' | 'delete') => {
    setIsMenuOpen(false);
    switch (action) {
      case 'view':
        onView(equipment);
        break;
      case 'delete':
        handleDelete();
        break;
    }
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${equipment.equipmentName}"? This action cannot be undone.`)) {
      onDelete(equipment);
    }
  };

  // Get equipment image URL - fallback to placeholder (FIXED)
  const equipmentImage = equipment.imageUrl || '/placeholder-equipment.png';

  const dateStatus = primaryDateInfo.date && primaryDateInfo.daysUntilDue !== undefined ? 
    getDateStatus(primaryDateInfo.daysUntilDue) : null;

  return (
    <div className="group bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300 ease-in-out">
      {/* Image Section */}
      <div className="relative h-32 bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-xl overflow-hidden">
        <Image
          src={equipmentImage}
          alt={equipment.equipmentName}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {/* Status Badge Overlay */}
        <div className="absolute top-3 left-3">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium backdrop-blur-sm bg-white/90 ${statusConfig}`}>
            {getStatusIcon()}
            <span className="ml-1">{statusText}</span>
          </span>
        </div>
        
        {/* Menu Button Overlay */}
        <div className="absolute top-3 right-3" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="inline-flex items-center justify-center w-7 h-7 text-gray-600 hover:text-gray-800 hover:bg-white/90 backdrop-blur-sm rounded-lg transition-all duration-200"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10 backdrop-blur-sm">
              <button
                onClick={() => handleMenuAction('view')}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Eye className="w-4 h-4 text-gray-400" />
                View Details
              </button>
              
              <div className="border-t border-gray-100 my-1"></div>
              
              <button
                onClick={() => handleMenuAction('delete')}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Equipment
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 space-y-3">
        {/* Equipment Name and Model */}
        <div className="space-y-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2">
            {equipment.equipmentName}
          </h3>
          <p className="text-gray-600 text-xs truncate">{equipment.model}</p>
        </div>

        {/* ID and Department */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <Hash className="w-3 h-3 text-gray-400" />
            <span className="truncate max-w-[80px]">{equipment.equipmentId}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Building className="w-3 h-3 text-gray-400" />
            <span className="truncate max-w-[80px]">{equipment.department}</span>
          </div>
        </div>

        {/* Maintenance Status */}
        {primaryDateInfo.type === 'faulty' && (
          <div className="flex items-center justify-between p-2 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs font-medium">Faulty</span>
            </div>
            <span className="text-xs text-red-600 font-medium">Needs Attention</span>
          </div>
        )}
        
        {primaryDateInfo.type !== 'faulty' && primaryDateInfo.type !== 'none' && primaryDateInfo.date && (
          <div className="space-y-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getDateIcon(primaryDateInfo.type)}
                <span className="text-xs font-medium text-gray-700 capitalize">
                  {primaryDateInfo.type}
                </span>
              </div>
              <div className={`text-xs font-semibold ${dateStatus?.color || 'text-gray-600'}`}>
                {formatDate(primaryDateInfo.date)}
              </div>
            </div>
            
            {/* Status indicator */}
            <div className="flex justify-between items-center">
              {primaryDateInfo.lastDate && (
                <span className="text-xs text-gray-500">
                  Last: {formatDate(primaryDateInfo.lastDate)}
                </span>
              )}
              
              {dateStatus && (
                <div className="flex gap-1">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${dateStatus.color} ${dateStatus.bgColor}`}>
                    {dateStatus.text}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
        
        {primaryDateInfo.type === 'none' && (
          <div className="text-center py-2 bg-gray-50 rounded-lg border border-gray-200">
            <span className="text-xs text-gray-400">No maintenance scheduled</span>
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="px-4 pb-4">
        <button
          onClick={() => handleMenuAction('view')}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
        >
          View Details
        </button>
      </div>
    </div>
  );
};