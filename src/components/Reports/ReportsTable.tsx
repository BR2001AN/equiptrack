import { Report, RepairAction } from '@/types/equipment';
import { formatDate } from '@/lib/utils';
import { AlertTriangle, CheckCircle, Clock, Archive, MoreVertical, Edit, Trash2, Eye, Wrench, TestTube, ClipboardCheck,History, Users } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface ReportsTableProps {
  reports: Report[];
  onEdit: (report: Report) => void;
  onDelete: (report: Report) => void;
  onView: (report: Report) => void;
  onAddDiagnostic: (report: Report) => void;
  onAddRepair: (report: Report) => void;
  onHandover: (report: Report) => void;
  deleteLoading?: string | null;
}

// Define a type for repair actions with assignedTo
type RepairActionWithAssigned = RepairAction & {
  assignedTo?: string;
};

export const ReportsTable: React.FC<ReportsTableProps> = ({
  reports,
  onEdit,
  onDelete,
  onView,
  onAddDiagnostic,
  onAddRepair,
  onHandover,
  deleteLoading,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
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

  const getPriorityColor = (priority: Report['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusColor = (status: Report['status']) => {
    switch (status) {
      case 'open': return 'bg-red-50 text-red-700 border border-red-200';
      case 'in_progress': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'diagnosis': return 'bg-purple-50 text-purple-700 border border-purple-200';
      case 'repair': return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'testing': return 'bg-cyan-50 text-cyan-700 border border-cyan-200';
      case 'resolved': return 'bg-green-50 text-green-700 border border-green-200';
      case 'closed': return 'bg-gray-50 text-gray-700 border border-gray-200';
      default: return 'bg-gray-50 text-gray-700 border border-gray-200';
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

  const handleDelete = (report: Report) => {
    if (confirm(`Are you sure you want to delete the report for "${report.equipmentName}"? This action cannot be undone.`)) {
      onDelete(report);
      setActiveMenu(null);
    }
  };

  const toggleMenu = (reportId: string) => {
    setActiveMenu(activeMenu === reportId ? null : reportId);
  };

  const toggleExpanded = (reportId: string) => {
    setExpandedReport(expandedReport === reportId ? null : reportId);
  };

  // Sort reports by report date (newest first)
  const sortedReports = [...reports].sort((a, b) => 
    new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime()
  );

  const getTimelineInfo = (report: Report) => {
    const diagnosticsCount = report.diagnostics?.length || 0;
    const repairsCount = report.repairActions?.length || 0;
    const hasHandover = !!report.handover;
    
    return { diagnosticsCount, repairsCount, hasHandover };
  };

  // Get assigned engineer from the latest repair action
  const getAssignedEngineer = (report: Report) => {
    if (!report.repairActions || report.repairActions.length === 0) {
      return report.assignedTechnician || 'Unassigned';
    }
    
    const latestRepair = report.repairActions[report.repairActions.length - 1] as RepairActionWithAssigned;
    return latestRepair.assignedTo || latestRepair.technician || report.assignedTechnician || 'Unassigned';
  };

  // Helper function to safely cast repair actions
  const getRepairWithAssigned = (repair: RepairAction): RepairActionWithAssigned => {
    return repair as RepairActionWithAssigned;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Table Header Info */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Equipment Maintenance Reports</h3>
            <p className="text-sm text-gray-600">
              Complete traceability from report to handover
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Showing {sortedReports.length} report{sortedReports.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="divide-y divide-gray-200">
        {sortedReports.map((report) => {
          const timelineInfo = getTimelineInfo(report);
          const isExpanded = expandedReport === report.id;
          const assignedEngineer = getAssignedEngineer(report);
          
          return (
            <div key={report.id} className="hover:bg-gray-50 transition-colors">
              {/* Main Report Row */}
              <div 
                className="px-6 py-4 cursor-pointer"
                onClick={() => toggleExpanded(report.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    {/* Equipment Icon & Name */}
                    <div className="flex-shrink-0 h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="h-6 w-6 text-blue-600" />
                    </div>
                    
                    {/* Main Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">
                          {report.equipmentName}
                        </h4>
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                          {getStatusIcon(report.status)}
                          {report.status.replace('_', ' ')}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(report.priority)}`}>
                          {report.priority.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Reported by:</span> {report.reportedBy}
                        </div>
                        <div>
                          <span className="font-medium">Report date:</span> {formatDate(report.reportDate)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">Assigned to:</span> {assignedEngineer}
                        </div>
                      </div>
                      
                      {/* Issue Preview */}
                      <p className="text-sm text-gray-700 mt-2 line-clamp-2">
                        {report.issue}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div 
                    className="flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="relative" ref={menuRef}>
                      <button
                        onClick={() => toggleMenu(report.id)}
                        className="inline-flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenu === report.id && (
                        <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                          <button
                            onClick={() => onView(report)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-gray-400" />
                            View Full Details
                          </button>
                          
                          <button
                            onClick={() => onAddDiagnostic(report)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-purple-700 hover:bg-purple-50 transition-colors"
                          >
                            <TestTube className="w-4 h-4 text-purple-500" />
                            Add Diagnosis
                          </button>
                          
                          <button
                            onClick={() => onAddRepair(report)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-amber-700 hover:bg-amber-50 transition-colors"
                          >
                            <Wrench className="w-4 h-4 text-amber-500" />
                            Log Repair
                          </button>

                          {report.status === 'resolved' && !report.handover && (
                            <button
                              onClick={() => onHandover(report)}
                              className="flex items-center gap-3 w-full px-3 py-2 text-sm text-green-700 hover:bg-green-50 transition-colors"
                            >
                              <ClipboardCheck className="w-4 h-4 text-green-500" />
                              Handover
                            </button>
                          )}
                          
                          <div className="border-t border-gray-100 my-1"></div>
                          
                          <button
                            onClick={() => onEdit(report)}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-blue-700 hover:bg-blue-50 transition-colors"
                          >
                            <Edit className="w-4 h-4 text-blue-500" />
                            Edit Report
                          </button>
                          
                          <button
                            onClick={() => handleDelete(report)}
                            disabled={deleteLoading === report.id}
                            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            {deleteLoading === report.id ? 'Deleting...' : 'Delete Report'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Timeline Progress */}
                <div className="mt-4 flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-6">
                    <div className={`flex items-center gap-2 ${report.diagnostics?.length ? 'text-purple-600' : 'text-gray-400'}`}>
                      <TestTube className="w-4 h-4" />
                      <span>{timelineInfo.diagnosticsCount} Diagnosis</span>
                    </div>
                    <div className={`flex items-center gap-2 ${report.repairActions?.length ? 'text-amber-600' : 'text-gray-400'}`}>
                      <Wrench className="w-4 h-4" />
                      <span>{timelineInfo.repairsCount} Repairs</span>
                    </div>
                    <div className={`flex items-center gap-2 ${timelineInfo.hasHandover ? 'text-green-600' : 'text-gray-400'}`}>
                      <ClipboardCheck className="w-4 h-4" />
                      <span>{timelineInfo.hasHandover ? 'Handed Over' : 'Pending Handover'}</span>
                    </div>
                  </div>
                  
                  <div className="text-gray-500 flex items-center gap-1">
                    <History className="w-4 h-4" />
                    {isExpanded ? 'Show less' : 'Show details'}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Diagnoses Section */}
                    <div>
                      <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <TestTube className="w-4 h-4 text-purple-500" />
                        Diagnostic History ({report.diagnostics?.length || 0})
                      </h5>
                      <div className="space-y-3">
                        {report.diagnostics?.length ? (
                          report.diagnostics.map((diagnostic) => (
                            <div key={diagnostic.id} className="bg-white p-3 rounded-lg border border-gray-200">
                              <div className="flex justify-between items-start mb-2">
                                <span className="font-medium text-gray-900">{diagnostic.technician}</span>
                                <span className="text-sm text-gray-500">{formatDate(diagnostic.date)}</span>
                              </div>
                              <p className="text-sm text-gray-700 mb-2">{diagnostic.findings}</p>
                              {diagnostic.partsRequired && diagnostic.partsRequired.length > 0 && (
                                <div className="text-sm text-gray-600">
                                  <span className="font-medium">Parts needed:</span> {diagnostic.partsRequired.join(', ')}
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-4 text-gray-500">
                            No diagnoses recorded yet
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Repairs Section */}
                    <div>
                      <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-amber-500" />
                        Repair History ({report.repairActions?.length || 0})
                      </h5>
                      <div className="space-y-3">
                        {report.repairActions?.length ? (
                          report.repairActions.map((repair) => {
                            const repairWithAssigned = getRepairWithAssigned(repair);
                            return (
                              <div key={repairWithAssigned.id} className="bg-white p-3 rounded-lg border border-gray-200">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <span className="font-medium text-gray-900">{repairWithAssigned.technician}</span>
                                    {repairWithAssigned.assignedTo && (
                                      <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                        <Users className="w-3 h-3" />
                                        Assigned to: {repairWithAssigned.assignedTo}
                                      </div>
                                    )}
                                  </div>
                                  <span className="text-sm text-gray-500">{formatDate(repairWithAssigned.date)}</span>
                                </div>
                                <p className="text-sm text-gray-700 mb-2">{repairWithAssigned.action}</p>
                                {repairWithAssigned.partsUsed && repairWithAssigned.partsUsed.length > 0 && (
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">Parts used:</span> {repairWithAssigned.partsUsed.map(p => `${p.partName} (${p.quantity})`).join(', ')}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center py-4 text-gray-500">
                            No repairs recorded yet
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Handover Section */}
                    {report.handover && (
                      <div className="lg:col-span-2">
                        <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                          <ClipboardCheck className="w-4 h-4 text-green-500" />
                          Handover Details
                        </h5>
                        <div className="bg-white p-4 rounded-lg border border-green-200">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <div className="text-sm text-gray-600">Handed over by</div>
                              <div className="font-medium">{report.handover.handedOverBy}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Received by</div>
                              <div className="font-medium">{report.handover.receivedBy}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Handover date</div>
                              <div className="font-medium">{formatDate(report.handover.handoverDate)}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Satisfaction</div>
                              <div className="font-medium capitalize">{report.handover.satisfaction}</div>
                            </div>
                          </div>
                          {report.handover.userComments && (
                            <div className="mt-3">
                              <div className="text-sm text-gray-600">User comments</div>
                              <div className="text-sm text-gray-700 mt-1">{report.handover.userComments}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {sortedReports.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No maintenance reports</h3>
          <p className="text-gray-600">No equipment maintenance reports found.</p>
        </div>
      )}
    </div>
  );
};