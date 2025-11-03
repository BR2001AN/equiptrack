import { ServiceRecord } from '@/types/equipment';
import { formatDate } from '@/lib/utils';
import { Wrench, CheckCircle, Clock, MoreVertical, Edit, Trash2, Eye, Building, User, XCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface ServiceTableProps {
  services: ServiceRecord[];
  onEdit: (service: ServiceRecord) => void;
  onDelete: (service: ServiceRecord) => void;
  onView: (service: ServiceRecord) => void;
}

export const ServiceTable: React.FC<ServiceTableProps> = ({
  services,
  onEdit,
  onDelete,
  onView,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getServiceTypeColor = (serviceType: ServiceRecord['serviceType']) => {
    switch (serviceType) {
      case 'preventive': return 'bg-blue-100 text-blue-800';
      case 'corrective': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getServiceProviderBadge = (provider: 'internal' | 'external') => {
    if (provider === 'internal') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          <User className="w-3 h-3" />
          Internal
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
        <Building className="w-3 h-3" />
        External
      </span>
    );
  };

  const getStatusBadge = (status: 'pass' | 'fail') => {
    if (status === 'pass') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3" />
          Pass
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <XCircle className="w-3 h-3" />
        Fail
      </span>
    );
  };

  const getDueStatusIcon = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return <Clock className="w-4 h-4 text-red-500" />;
    if (daysDiff <= 30) return <Clock className="w-4 h-4 text-orange-500" />;
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const getDueStatusColor = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return 'bg-red-50 text-red-700 border-red-200';
    if (daysDiff <= 30) return 'bg-orange-50 text-orange-700 border-orange-200';
    return 'bg-green-50 text-green-700 border-green-200';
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

  const handleDelete = (service: ServiceRecord) => {
    if (confirm(`Are you sure you want to delete the service record for "${service.equipmentName}"? This action cannot be undone.`)) {
      onDelete(service);
      setActiveMenu(null);
    }
  };

  const handleEdit = (service: ServiceRecord) => {
    onEdit(service);
    setActiveMenu(null);
  };

  const handleView = (service: ServiceRecord) => {
    onView(service);
    setActiveMenu(null);
  };

  const toggleMenu = (serviceId: string) => {
    setActiveMenu(activeMenu === serviceId ? null : serviceId);
  };

  // Sort services by next due date (closest first)
  const sortedServices = [...services].sort((a, b) => 
    new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime()
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Table Header Info */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Service Records</h3>
            <p className="text-sm text-gray-600">
              Showing {sortedServices.length} service record{sortedServices.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Sorted by: Next Due Date
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Equipment
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Service Type
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assigned To
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dates
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Due Status
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedServices.map((service) => (
              <tr 
                key={service.id} 
                className="hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => handleView(service)}
              >
                {/* Equipment Information */}
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Wrench className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{service.equipmentName}</div>
                      <div className="text-sm text-gray-500 truncate">ID: {service.equipmentId}</div>
                      {service.failureReason && (
                        <div className="text-xs text-red-500 mt-1 truncate" title={service.failureReason}>
                          ❌ {service.failureReason}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                {/* Service Details */}
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getServiceTypeColor(service.serviceType)}`}>
                      {service.serviceType.toUpperCase()}
                    </span>
                    {getServiceProviderBadge(service.serviceProvider)}
                    {getStatusBadge(service.status)}
                  </div>
                </td>

                {/* Assigned To & Performed By */}
                <td className="px-6 py-4">
                  <div className="space-y-2">
                    <div>
                      <div className="text-xs text-gray-500">Assigned:</div>
                      <div className="text-sm font-medium text-gray-900 truncate">{service.assignedTo}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Performed:</div>
                      <div className="text-sm text-gray-900 truncate">{service.performedBy}</div>
                      {service.serviceProvider === 'external' && service.company && (
                        <div className="text-xs text-gray-500 truncate">by {service.company}</div>
                      )}
                    </div>
                  </div>
                </td>

                {/* Status Summary */}
                <td className="px-6 py-4">
                  <div className="space-y-2">
                    <div 
                      className="text-sm text-gray-900 line-clamp-2" 
                      title={service.description}
                    >
                      {service.description}
                    </div>
                    
                    {/* Quick Info Badges */}
                    <div className="flex flex-wrap gap-1">
                      {(service.partsReplaced && service.partsReplaced.length > 0) && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800">
                          {service.partsReplaced.length} part{service.partsReplaced.length !== 1 ? 's' : ''}
                        </span>
                      )}
                      {(service.missingParts && service.missingParts.length > 0) && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-orange-100 text-orange-800">
                          {service.missingParts.length} missing
                        </span>
                      )}
                      {(service.toolsUsed && service.toolsUsed.length > 0) && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                          {service.toolsUsed.length} tool{service.toolsUsed.length !== 1 ? 's' : ''}
                        </span>
                      )}
                      {service.notes && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800">
                          Has notes
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* Dates */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm space-y-1">
                    <div>
                      <div className="text-xs text-gray-500">Serviced:</div>
                      <div className="font-medium text-gray-900">{formatDate(service.datePerformed)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Due:</div>
                      <div className="font-medium text-gray-900">{formatDate(service.nextDueDate)}</div>
                    </div>
                  </div>
                </td>

                {/* Due Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${getDueStatusColor(service.nextDueDate)}`}>
                    {getDueStatusIcon(service.nextDueDate)}
                    {getDueStatusText(service.nextDueDate)}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end">
                    <div 
                      className="relative" 
                      ref={menuRef}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => toggleMenu(service.id)}
                        className="inline-flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenu === service.id && (
                        <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                          <button
                            onClick={() => handleView(service)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-gray-400" />
                            View Details
                          </button>
                          
                          <button
                            onClick={() => handleEdit(service)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Edit className="w-4 h-4 text-gray-400" />
                            Edit Record
                          </button>
                          
                          <div className="border-t border-gray-100 my-1"></div>
                          
                          <button
                            onClick={() => handleDelete(service)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete Record
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {sortedServices.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Wrench className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No service records found</h3>
          <p className="text-gray-600">No service records match your current filters.</p>
        </div>
      )}

      {/* Table Footer */}
      {sortedServices.length > 0 && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <div>
              Showing {sortedServices.length} of {services.length} service records
            </div>
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <div className="w-3 h-3 bg-red-100 rounded-full mr-1"></div>
                Overdue
              </span>
              <span className="flex items-center">
                <div className="w-3 h-3 bg-orange-100 rounded-full mr-1"></div>
                Due Soon
              </span>
              <span className="flex items-center">
                <div className="w-3 h-3 bg-green-100 rounded-full mr-1"></div>
                Up to Date
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};