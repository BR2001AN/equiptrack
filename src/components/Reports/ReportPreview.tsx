import { Report, HandoverRecord } from '@/types/equipment';
import { formatDate } from '@/lib/utils';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Archive, 
  Calendar, 
  Wrench, 
  TestTube, 
  ClipboardCheck,
  FileText,
  Package,
  Star,
  Trash2,
  X
} from 'lucide-react';

interface ReportPreviewProps {
  report: Report;
  onClose: () => void;
  onDelete: (report: Report) => void;
  deleteLoading?: boolean;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({
  report,
  onClose,
  onDelete,
  deleteLoading = false,
}) => {
  const getPriorityColor = (priority: Report['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: Report['status']) => {
    switch (status) {
      case 'open': return 'bg-red-50 text-red-700 border-red-200';
      case 'in_progress': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'diagnosis': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'repair': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'testing': return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      case 'resolved': return 'bg-green-50 text-green-700 border-green-200';
      case 'closed': return 'bg-gray-50 text-gray-700 border-gray-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: Report['status']) => {
    switch (status) {
      case 'open': return <AlertTriangle className="w-4 h-4" />;
      case 'in_progress': return <Clock className="w-4 h-4" />;
      case 'diagnosis': return <TestTube className="w-4 h-4" />;
      case 'repair': return <Wrench className="w-4 h-4" />;
      case 'testing': return <ClipboardCheck className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'closed': return <Archive className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getSatisfactionStars = (satisfaction: HandoverRecord['satisfaction']) => {
    const levels = {
      poor: 1,
      fair: 2,
      good: 3,
      excellent: 4
    };
    
    return Array.from({ length: 4 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < levels[satisfaction] 
            ? satisfaction === 'poor' ? 'text-red-500' :
              satisfaction === 'fair' ? 'text-orange-500' :
              satisfaction === 'good' ? 'text-yellow-500' :
              'text-green-500'
            : 'text-gray-300'
        }`}
        fill="currentColor"
      />
    ));
  };

  const getTimelineEvents = () => {
    const events: Array<{
      type: 'report' | 'diagnostic' | 'repair' | 'handover';
      date: Date;
      title: string;
      description: string;
      icon: React.ReactNode;
      color: string;
    }> = [];

    // Report creation
    events.push({
      type: 'report',
      date: new Date(report.reportDate),
      title: 'Issue Reported',
      description: `Reported by ${report.reportedBy}`,
      icon: <AlertTriangle className="w-4 h-4" />,
      color: 'bg-red-500'
    });

    // Diagnostics
    report.diagnostics?.forEach((diagnostic, index) => {
      events.push({
        type: 'diagnostic',
        date: new Date(diagnostic.date),
        title: `Diagnosis ${index + 1}`,
        description: `By ${diagnostic.technician}`,
        icon: <TestTube className="w-4 h-4" />,
        color: 'bg-purple-500'
      });
    });

    // Repairs
    report.repairActions?.forEach((repair, index) => {
      events.push({
        type: 'repair',
        date: new Date(repair.date),
        title: `Repair ${index + 1}`,
        description: `By ${repair.technician}`,
        icon: <Wrench className="w-4 h-4" />,
        color: 'bg-amber-500'
      });
    });

    // Handover
    if (report.handover) {
      events.push({
        type: 'handover',
        date: new Date(report.handover.handoverDate),
        title: 'Equipment Handover',
        description: `To ${report.handover.receivedBy}`,
        icon: <ClipboardCheck className="w-4 h-4" />,
        color: 'bg-green-500'
      });
    }

    // Sort by date
    return events.sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete the report for "${report.equipmentName}"? This action cannot be undone.`)) {
      onDelete(report);
    }
  };

  const timelineEvents = getTimelineEvents();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden flex flex-col">
        {/* Compact Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{report.equipmentName}</h2>
              <p className="text-gray-500 text-sm">Report ID: {report.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              disabled={deleteLoading}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm text-red-600 bg-white border border-red-300 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              {deleteLoading ? 'Deleting...' : 'Delete'}
            </button>
            <button
              onClick={onClose}
              className="inline-flex items-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1">
          <div className="p-6 space-y-6">
            {/* Status & Priority Badges */}
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(report.status)} border`}>
                {getStatusIcon(report.status)}
                {report.status.replace('_', ' ')}
              </span>
              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${getPriorityColor(report.priority)} border`}>
                {report.priority.toUpperCase()}
              </span>
              <div className="text-sm text-gray-500 ml-auto">
                <Calendar className="w-4 h-4 inline mr-1" />
                {formatDate(report.reportDate)}
              </div>
            </div>

            {/* Quick Info Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-gray-500 mb-1">Reported By</div>
                <div className="font-medium text-gray-900">{report.reportedBy}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-gray-500 mb-1">Assigned To</div>
                <div className="font-medium text-gray-900">{report.assignedTechnician || 'Unassigned'}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-gray-500 mb-1">Diagnostics</div>
                <div className="font-medium text-gray-900">{report.diagnostics?.length || 0}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-gray-500 mb-1">Repairs</div>
                <div className="font-medium text-gray-900">{report.repairActions?.length || 0}</div>
              </div>
            </div>

            {/* Issue Description */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-500" />
                Issue Description
              </h3>
              <p className="text-gray-700 text-sm leading-relaxed">{report.issue}</p>
            </div>

            {/* Timeline */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Maintenance Timeline</h3>
              <div className="space-y-3">
                {timelineEvents.map((event, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white ${event.color} flex-shrink-0 mt-0.5`}>
                      {event.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-gray-900 text-sm">{event.title}</h4>
                        <span className="text-xs text-gray-500 whitespace-nowrap ml-2">{formatDate(event.date)}</span>
                      </div>
                      <p className="text-gray-600 text-xs mt-0.5 truncate">{event.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Diagnostics Section */}
            {report.diagnostics && report.diagnostics.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TestTube className="w-4 h-4 text-purple-500" />
                  Diagnostics ({report.diagnostics.length})
                </h3>
                <div className="space-y-4">
                  {report.diagnostics.map((diagnostic) => (
                    <div key={diagnostic.id} className="border-l-2 border-purple-200 pl-3">
                      <div className="mb-2">
                        <h4 className="font-medium text-gray-900 text-sm">{diagnostic.technician}</h4>
                        <p className="text-xs text-gray-500">{formatDate(diagnostic.date)}</p>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <h5 className="font-medium text-gray-700 text-xs mb-1">Findings</h5>
                          <p className="text-gray-600 text-xs leading-relaxed">{diagnostic.findings}</p>
                        </div>
                        
                        <div>
                          <h5 className="font-medium text-gray-700 text-xs mb-1">Recommendations</h5>
                          <p className="text-gray-600 text-xs leading-relaxed">{diagnostic.recommendations}</p>
                        </div>

                        {diagnostic.partsRequired && diagnostic.partsRequired.length > 0 && (
                          <div>
                            <h5 className="font-medium text-gray-700 text-xs mb-2 flex items-center gap-1">
                              <Package className="w-3 h-3" />
                              Parts Required
                            </h5>
                            <div className="flex flex-wrap gap-1">
                              {diagnostic.partsRequired.map((part, partIndex) => (
                                <span
                                  key={partIndex}
                                  className="inline-flex items-center px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-xs"
                                >
                                  {part}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {diagnostic.estimatedTime && (
                          <div className="text-xs text-gray-600">
                            <span className="font-medium">Estimated Time:</span> {diagnostic.estimatedTime}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Repairs Section */}
            {report.repairActions && report.repairActions.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-500" />
                  Repairs ({report.repairActions.length})
                </h3>
                <div className="space-y-4">
                  {report.repairActions.map((repair) => (
                    <div key={repair.id} className="border-l-2 border-amber-200 pl-3">
                      <div className="mb-2">
                        <h4 className="font-medium text-gray-900 text-sm">{repair.technician}</h4>
                        <p className="text-xs text-gray-500">{formatDate(repair.date)}</p>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div>
                          <h5 className="font-medium text-gray-700 text-xs mb-1">Repair Action</h5>
                          <p className="text-gray-600 text-xs leading-relaxed">{repair.action}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="font-medium text-gray-700">Hours:</span>{' '}
                            <span className="text-gray-600">{repair.hoursWorked}</span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Assigned To:</span>{' '}
                            <span className="text-gray-600">{repair.assignedTo}</span>
                          </div>
                        </div>

                        {repair.notes && (
                          <div>
                            <span className="font-medium text-gray-700 text-xs">Notes:</span>{' '}
                            <span className="text-gray-600 text-xs">{repair.notes}</span>
                          </div>
                        )}

                        {repair.partsUsed && repair.partsUsed.length > 0 && (
                          <div>
                            <h5 className="font-medium text-gray-700 text-xs mb-2 flex items-center gap-1">
                              <Package className="w-3 h-3" />
                              Parts Used
                            </h5>
                            <div className="space-y-1">
                              {repair.partsUsed.map((part, partIndex) => (
                                <div key={partIndex} className="flex justify-between items-center text-xs bg-amber-50 p-2 rounded">
                                  <div className="truncate">
                                    <span className="font-medium text-gray-900">{part.partName}</span>
                                    {part.partNumber && (
                                      <span className="text-gray-500 ml-1">({part.partNumber})</span>
                                    )}
                                  </div>
                                  <div className="text-gray-600 whitespace-nowrap ml-2">
                                    Qty: {part.quantity}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Handover Section */}
            {report.handover && (
              <div className="bg-white border border-green-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-green-500" />
                  Equipment Handover
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-gray-700 text-xs mb-1">Handed Over By</h4>
                      <p className="text-gray-900">{report.handover.handedOverBy}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-700 text-xs mb-1">Received By</h4>
                      <p className="text-gray-900">{report.handover.receivedBy}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-700 text-xs mb-1">Handover Date</h4>
                      <p className="text-gray-900">{formatDate(report.handover.handoverDate)}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-gray-700 text-xs mb-1">User Satisfaction</h4>
                      <div className="flex items-center gap-1">
                        {getSatisfactionStars(report.handover.satisfaction)}
                        <span className="text-xs text-gray-600 capitalize ml-2">
                          {report.handover.satisfaction}
                        </span>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-700 text-xs mb-1">User Acknowledgment</h4>
                      <p className="text-gray-900 text-xs">{report.handover.userSignature}</p>
                    </div>
                    {report.handover.userComments && (
                      <div>
                        <h4 className="font-medium text-gray-700 text-xs mb-1">User Comments</h4>
                        <p className="text-gray-900 text-xs">{report.handover.userComments}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="font-medium text-gray-700 text-xs mb-1">Testing & Verification Results</h4>
                  <p className="text-gray-600 text-xs leading-relaxed">{report.handover.testingResults}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};