import { CalibrationRecord } from '@/types/equipment';
import { formatDate } from '@/lib/utils';
import { Calendar, User, MoreVertical, Edit, Trash2, Eye, Building, CheckCircle, XCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface CalibrationTableProps {
  calibrations: CalibrationRecord[];
  onEdit: (calibration: CalibrationRecord) => void;
  onDelete: (calibration: CalibrationRecord) => void;
  onView: (calibration: CalibrationRecord) => void;
}

export const CalibrationTable: React.FC<CalibrationTableProps> = ({
  calibrations,
  onEdit,
  onDelete,
  onView,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [recentlyUpdated, setRecentlyUpdated] = useState<Set<string>>(new Set());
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

  // Clear recently updated highlights after 3 seconds
  useEffect(() => {
    if (recentlyUpdated.size > 0) {
      const timer = setTimeout(() => {
        setRecentlyUpdated(new Set());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [recentlyUpdated]);

  const getStatusColor = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return 'bg-red-100 text-red-800';
    if (daysDiff <= 30) return 'bg-orange-100 text-orange-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusIcon = (nextDueDate: Date) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff <= 0) return <Calendar className="w-4 h-4 text-red-500" />;
    if (daysDiff <= 30) return <Calendar className="w-4 h-4 text-orange-500" />;
    return <Calendar className="w-4 h-4 text-green-500" />;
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

  const getCalibrationTypeBadge = (type: 'internal' | 'external') => {
    if (type === 'internal') {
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

  const handleDelete = (calibration: CalibrationRecord) => {
    if (confirm(`Are you sure you want to delete the calibration record for "${calibration.equipmentName}"? This action cannot be undone.`)) {
      onDelete(calibration);
      setActiveMenu(null);
    }
  };

  const handleEdit = (calibration: CalibrationRecord) => {
    onEdit(calibration);
    setActiveMenu(null);
  };

  const handleView = (calibration: CalibrationRecord) => {
    onView(calibration);
    setActiveMenu(null);
  };

  const toggleMenu = (calibrationId: string) => {
    setActiveMenu(activeMenu === calibrationId ? null : calibrationId);
  };


  const getRowClass = (equipmentId: string) => {
    const baseClass = "hover:bg-gray-50 transition-colors cursor-pointer";
    if (recentlyUpdated.has(equipmentId)) {
      return `${baseClass} bg-green-50 border-l-4 border-l-green-500`;
    }
    return baseClass;
  };

  // Sort calibrations by next due date (closest first)
  const sortedCalibrations = [...calibrations].sort((a, b) => 
    new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime()
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Table Header Info */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Calibration Records</h3>
            <p className="text-sm text-gray-600">
              Showing {sortedCalibrations.length} calibration record{sortedCalibrations.length !== 1 ? 's' : ''}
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
                Equipment Information
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type & Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assigned To
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Performed By
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Certificate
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
            {sortedCalibrations.map((calibration) => (
              <tr 
                key={calibration.id} 
                className={getRowClass(calibration.equipmentId)}
                onClick={() => handleView(calibration)}
              >
                {/* Equipment Information */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{calibration.equipmentName}</div>
                      <div className="text-sm text-gray-500">ID: {calibration.equipmentId}</div>
                      {calibration.activityDescription && (
                        <div className="text-xs text-gray-500 mt-1 max-w-xs truncate" title={calibration.activityDescription}>
                          {calibration.activityDescription}
                        </div>
                      )}
                      {calibration.notes && (
                        <div className="text-xs text-gray-400 mt-1 max-w-xs truncate" title={calibration.notes}>
                          Notes: {calibration.notes}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                {/* Type & Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col gap-2">
                    {getCalibrationTypeBadge(calibration.calibrationType)}
                    {getStatusBadge(calibration.status)}
                  </div>
                </td>

                {/* Assigned To */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 font-medium">{calibration.AssignedTo}</div>
                </td>

                {/* Performed By */}
                <td className="px-6 py-4 whitespace-nowrap">
                  {calibration.calibrationType === 'internal' && calibration.technician && (
                    <div className="text-sm text-gray-900">{calibration.technician}</div>
                  )}
                  {calibration.calibrationType === 'external' && (
                    <>
                      {calibration.company && (
                        <div className="text-sm text-gray-900">{calibration.company}</div>
                      )}
                      {calibration.technician && (
                        <div className="text-xs text-gray-500">by {calibration.technician}</div>
                      )}
                    </>
                  )}
                  {!calibration.technician && !calibration.company && (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </td>

                {/* Certificate */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {calibration.certificateNumber || (
                      <span className="text-gray-400">-</span>
                    )}
                  </div>
                </td>

                {/* Dates */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm space-y-1">
                    <div>
                      <div className="text-xs text-gray-500">Calibrated:</div>
                      <div className="font-medium text-gray-900">{formatDate(calibration.datePerformed)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Due:</div>
                      <div className="font-medium text-gray-900">{formatDate(calibration.nextDueDate)}</div>
                    </div>
                  </div>
                </td>

                {/* Due Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(calibration.nextDueDate)}`}>
                    {getStatusIcon(calibration.nextDueDate)}
                    {getStatusText(calibration.nextDueDate)}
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
                        onClick={() => toggleMenu(calibration.id)}
                        className="inline-flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenu === calibration.id && (
                        <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                          <button
                            onClick={() => handleView(calibration)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-gray-400" />
                            View Details
                          </button>
                          
                          <button
                            onClick={() => handleEdit(calibration)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Edit className="w-4 h-4 text-gray-400" />
                            Edit Record
                          </button>
                          
                          <div className="border-t border-gray-100 my-1"></div>
                          
                          <button
                            onClick={() => handleDelete(calibration)}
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
      {sortedCalibrations.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No calibration records found</h3>
          <p className="text-gray-600">No calibration records match your current filters.</p>
        </div>
      )}

      {/* Table Footer */}
      {sortedCalibrations.length > 0 && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <div>
              Showing {sortedCalibrations.length} of {calibrations.length} calibration records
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