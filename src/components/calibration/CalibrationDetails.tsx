'use client';

import { CalibrationRecord } from '@/types/equipment';
import { EquipmentModal } from '@/components/equipment/EquipmentModal';
import { formatDate } from '@/lib/utils';
import { Calendar, User, FileText, ShieldCheck, Edit, Building, CheckCircle, XCircle } from 'lucide-react';

interface CalibrationDetailsProps {
  calibration: CalibrationRecord;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
}

export const CalibrationDetails: React.FC<CalibrationDetailsProps> = ({
  calibration,
  isOpen,
  onClose,
  onEdit,
}) => {
  const getDueStatusColor = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return 'bg-red-100 text-red-800';
    if (daysDiff <= 30) return 'bg-orange-100 text-orange-800';
    return 'bg-green-100 text-green-800';
  };

  const getDueStatusText = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return 'Overdue';
    if (daysDiff <= 30) return 'Due Soon';
    return 'Up to Date';
  };

  const getCalibrationTypeBadge = (type: 'internal' | 'external') => {
    if (type === 'internal') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          <User className="w-4 h-4" />
          Internal Calibration
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
        <Building className="w-4 h-4" />
        External Calibration
      </span>
    );
  };

  const getResultStatusBadge = (status: 'pass' | 'fail') => {
    if (status === 'pass') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <CheckCircle className="w-4 h-4" />
          Passed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
        <XCircle className="w-4 h-4" />
        Failed
      </span>
    );
  };

  return (
    <EquipmentModal
      isOpen={isOpen}
      onClose={onClose}
      title="Calibration Details"
      subtitle={`Calibration record for ${calibration.equipmentName}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{calibration.equipmentName}</h3>
            <p className="text-sm text-gray-600">Equipment ID: {calibration.equipmentId}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onEdit}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap gap-3">
          {getCalibrationTypeBadge(calibration.calibrationType)}
          {getResultStatusBadge(calibration.status)}
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDueStatusColor(calibration.nextDueDate)}`}>
            {getDueStatusText(calibration.nextDueDate)}
          </span>
        </div>

        {/* Main Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Basic Information */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Calibration Information</h4>
            
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Calibration Date</p>
                <p className="text-sm text-gray-900">{formatDate(calibration.datePerformed)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Next Due Date</p>
                <p className="text-sm text-gray-900">{formatDate(calibration.nextDueDate)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Assigned To</p>
                <p className="text-sm text-gray-900">{calibration.AssignedTo}</p>
              </div>
            </div>

            {calibration.certificateNumber && (
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Certificate Number</p>
                  <p className="text-sm text-gray-900">{calibration.certificateNumber}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Calibration Specific Details */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Calibration Details</h4>
            
            {/* Performed By Information */}
            {calibration.calibrationType === 'internal' && calibration.technician && (
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Performed By</p>
                  <p className="text-sm text-gray-900">{calibration.technician}</p>
                  <p className="text-xs text-gray-500">Technician</p>
                </div>
              </div>
            )}

            {calibration.calibrationType === 'external' && (
              <>
                {calibration.company && (
                  <div className="flex items-center gap-3">
                    <Building className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Performed By</p>
                      <p className="text-sm text-gray-900">{calibration.company}</p>
                      {calibration.technician && (
                        <p className="text-xs text-gray-500">by {calibration.technician}</p>
                      )}
                    </div>
                  </div>
                )}
                {!calibration.company && calibration.technician && (
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Performed By</p>
                      <p className="text-sm text-gray-900">{calibration.technician}</p>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Result Impact */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-900 mb-1">Calibration Result Impact</p>
              <p className="text-sm text-gray-600">
                {calibration.status === 'pass' 
                  ? 'Equipment passed calibration and is in good working condition.'
                  : 'Equipment failed calibration and has been marked as faulty. Requires attention before use.'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Calibration Activity Description */}
        {calibration.activityDescription && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-gray-400" />
              <h4 className="text-sm font-semibold text-gray-900">Calibration Activities Performed</h4>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{calibration.activityDescription}</p>
            </div>
          </div>
        )}

        {/* Additional Notes */}
        {calibration.notes && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-gray-400" />
              <h4 className="text-sm font-semibold text-gray-900">Additional Notes</h4>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{calibration.notes}</p>
            </div>
          </div>
        )}

        {/* Equipment Status Impact */}
        <div className="border-t pt-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-900 mb-1">Equipment Status</p>
            <p className="text-sm text-blue-700">
              This calibration result has {calibration.status === 'pass' 
                ? 'set the equipment status to "Good" (provided no other issues exist).' 
                : 'set the equipment status to "Faulty" and requires immediate attention.'
              }
            </p>
          </div>
        </div>
      </div>
    </EquipmentModal>
  );
};