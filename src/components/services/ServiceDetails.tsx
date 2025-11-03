'use client';

import { ServiceRecord } from '@/types/equipment';
import { EquipmentModal } from '@/components/equipment/EquipmentModal';
import { formatDate } from '@/lib/utils';
import { Calendar, User, Wrench, FileText, Package, Edit, Building, CheckCircle, XCircle, Hammer, AlertTriangle } from 'lucide-react';

interface ServiceDetailsProps {
  service: ServiceRecord;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
}

export const ServiceDetails: React.FC<ServiceDetailsProps> = ({
  service,
  isOpen,
  onClose,
  onEdit,
}) => {
  const getServiceTypeColor = (serviceType: string) => {
    return serviceType === 'preventive' 
      ? 'bg-blue-100 text-blue-800' 
      : 'bg-orange-100 text-orange-800';
  };

  const getStatusColor = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return 'bg-red-100 text-red-800';
    if (daysDiff <= 30) return 'bg-orange-100 text-orange-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return 'Overdue';
    if (daysDiff <= 30) return 'Due Soon';
    return 'Up to Date';
  };

  const getServiceProviderBadge = (provider: 'internal' | 'external') => {
    if (provider === 'internal') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          <User className="w-4 h-4" />
          Internal
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
        <Building className="w-4 h-4" />
        External
      </span>
    );
  };

  const getStatusBadge = (status: 'pass' | 'fail') => {
    if (status === 'pass') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <CheckCircle className="w-4 h-4" />
          Pass
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
        <XCircle className="w-4 h-4" />
        Fail
      </span>
    );
  };

  return (
    <EquipmentModal
      isOpen={isOpen}
      onClose={onClose}
      title="Service Details"
      subtitle={`Service record for ${service.equipmentName}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{service.equipmentName}</h3>
            <p className="text-sm text-gray-600">Equipment ID: {service.equipmentId}</p>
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
        <div className="flex gap-3 flex-wrap">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getServiceTypeColor(service.serviceType)}`}>
            {service.serviceType.toUpperCase()}
          </span>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(service.nextDueDate)}`}>
            {getStatusText(service.nextDueDate)}
          </span>
          {getServiceProviderBadge(service.serviceProvider)}
          {getStatusBadge(service.status)}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Service Date</p>
                <p className="text-sm text-gray-900">{formatDate(service.datePerformed)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Next Due Date</p>
                <p className="text-sm text-gray-900">{formatDate(service.nextDueDate)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Assigned To</p>
                <p className="text-sm text-gray-900">{service.assignedTo}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Performed By</p>
                <p className="text-sm text-gray-900">{service.performedBy}</p>
                {service.serviceProvider === 'external' && service.company && (
                  <p className="text-xs text-gray-500 mt-1">Company: {service.company}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Wrench className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Service Type</p>
                <p className="text-sm text-gray-900 capitalize">{service.serviceType}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Wrench className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Service Provider</p>
                <p className="text-sm text-gray-900 capitalize">{service.serviceProvider}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-600">Service Status</p>
                <p className="text-sm text-gray-900 capitalize">{service.status}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Failure Reason */}
        {service.failureReason && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="w-5 h-5 text-red-400" />
              <h4 className="text-sm font-medium text-gray-900">Failure Reason</h4>
            </div>
            <div className="bg-red-50 rounded-lg p-4 border border-red-100">
              <p className="text-sm text-red-700 whitespace-pre-wrap">{service.failureReason}</p>
            </div>
          </div>
        )}

        {/* Description */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-gray-400" />
            <h4 className="text-sm font-medium text-gray-900">Service Description</h4>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{service.description}</p>
          </div>
        </div>

        {/* Parts Replaced */}
        {service.partsReplaced && service.partsReplaced.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Package className="w-5 h-5 text-gray-400" />
              <h4 className="text-sm font-medium text-gray-900">Parts Replaced</h4>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <ul className="space-y-2">
                {service.partsReplaced.map((part, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                    {part}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Missing Parts */}
        {service.missingParts && service.missingParts.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
              <h4 className="text-sm font-medium text-gray-900">Missing Parts</h4>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
              <ul className="space-y-2">
                {service.missingParts.map((part, index) => (
                  <li key={index} className="text-sm text-orange-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                    {part}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tools Used */}
        {service.toolsUsed && service.toolsUsed.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Hammer className="w-5 h-5 text-blue-400" />
              <h4 className="text-sm font-medium text-gray-900">Tools Used</h4>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <ul className="space-y-2">
                {service.toolsUsed.map((tool, index) => (
                  <li key={index} className="text-sm text-blue-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Notes */}
        {service.notes && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Additional Notes</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{service.notes}</p>
            </div>
          </div>
        )}
      </div>
    </EquipmentModal>
  );
};