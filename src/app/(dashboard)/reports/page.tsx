'use client';

import { useState } from 'react';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { Report, Equipment, DiagnosticEntry, RepairAction, HandoverRecord } from '@/types/equipment';
import { ReportsTable } from '@/components/Reports/ReportsTable';
import { ReportForm } from '@/components/Reports/ReportForm';
import { DiagnosticForm } from '@/components/Reports/DiagnosticForm';
import { RepairForm } from '@/components/Reports/RepairForm';
import { HandoverForm } from '@/components/Reports/HandoverForm';
import { ReportPreview } from '@/components/Reports/ReportPreview';
import { EquipmentModal } from '@/components/equipment/EquipmentModal';
import { AlertCircle, CheckCircle, Clock, Archive, Plus, Search, TestTube} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ReportsPage() {
  const {
    reports,
    addReport,
    updateReport,
    deleteReport,
    getReportsSummary,
    equipment,
  } = useEquipmentInventory();

  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [activeModal, setActiveModal] = useState<'report' | 'diagnostic' | 'repair' | 'handover' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Report['status'] | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Report['priority'] | 'all'>('all');
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<Report | null>(null);

  const summary = getReportsSummary();

  const filteredReports = reports.filter(report => {
    const matchesSearch = 
      report.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.reportedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.issue.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (report.assignedTechnician && report.assignedTechnician.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || report.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  
  const handleDeleteReport = async (report: Report) => {
    if (!confirm(`Are you sure you want to delete the report for "${report.equipmentName}"? This action cannot be undone.`)) {
      return;
    }

    setDeleteLoading(report.id);
    try {
      await deleteReport(report.id);
      console.log('Report deleted successfully');
    } catch (error) {
      console.error('Failed to delete report:', error);
      alert('Failed to delete report. Please try again.');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleCreateReport = (equipment?: Equipment) => {
    setSelectedEquipment(equipment || null);
    setSelectedReport(null);
    setActiveModal('report');
  };

  const handleEditReport = (report: Report) => {
    setSelectedReport(report);
    setSelectedEquipment(null);
    setActiveModal('report');
  };

  const handleAddDiagnostic = (report: Report) => {
    setSelectedReport(report);
    setActiveModal('diagnostic');
  };

  const handleAddRepair = (report: Report) => {
    setSelectedReport(report);
    setActiveModal('repair');
  };

  const handleHandover = (report: Report) => {
    setSelectedReport(report);
    setActiveModal('handover');
  };

  const handleSubmitReport = async (data: Omit<Report, 'id'>) => {
    try {
      if (selectedReport) {
        await updateReport(selectedReport.id, data);
      } else {
        await addReport(data);
      }
      setActiveModal(null);
      setSelectedReport(null);
      setSelectedEquipment(null);
    } catch (error) {
      console.error('Failed to save report:', error);
      alert('Failed to save report. Please try again.');
    }
  };

  
  const handleSubmitDiagnostic = async (diagnostic: Omit<DiagnosticEntry, 'id'>) => {
    if (!selectedReport) return;

    try {
      
      const updatedReport: Report = {
        ...selectedReport,
        diagnostics: [...selectedReport.diagnostics, {
          ...diagnostic,
          id: crypto.randomUUID(),
        }],
        status: selectedReport.status === 'open' ? 'diagnosis' : selectedReport.status,
      };

      await updateReport(selectedReport.id, updatedReport);
      setActiveModal(null);
      setSelectedReport(null);
    } catch (error) {
      console.error('Failed to add diagnostic:', error);
      alert('Failed to add diagnostic. Please try again.');
    }
  };

  const handleSubmitRepair = async (repair: Omit<RepairAction, 'id'>) => {
    if (!selectedReport) return;

    try {
    
      const updatedReport: Report = {
        ...selectedReport,
        repairActions: [...selectedReport.repairActions, {
          ...repair,
          id: crypto.randomUUID(),
        }],
        status: 'repair',
      };

      await updateReport(selectedReport.id, updatedReport);
      setActiveModal(null);
      setSelectedReport(null);
    } catch (error) {
      console.error('Failed to add repair:', error);
      alert('Failed to add repair. Please try again.');
    }
  };

  const handleSubmitHandover = async (handover: Omit<HandoverRecord, 'id'>) => {
    if (!selectedReport) return;

    try {
  
      const updatedReport: Report = {
        ...selectedReport,
        handover: {
          ...handover,
          id: crypto.randomUUID(),
        },
        status: 'closed',
        resolvedDate: new Date(),
        actualCompletion: new Date(),
      };

      await updateReport(selectedReport.id, updatedReport);
      setActiveModal(null);
      setSelectedReport(null);
    } catch (error) {
      console.error('Failed to complete handover:', error);
      alert('Failed to complete handover. Please try again.');
    }
  };

 

  const statusFilters = [
    { value: 'all', label: 'All Status', count: reports.length, icon: null },
    { value: 'open', label: 'Open', count: summary.open, icon: AlertCircle },
    { value: 'in_progress', label: 'In Progress', count: summary.inProgress, icon: Clock },
    { value: 'diagnosis', label: 'Diagnosis', count: reports.filter(r => r.status === 'diagnosis').length, icon: TestTube },
    { value: 'resolved', label: 'Resolved', count: summary.resolved, icon: CheckCircle },
    { value: 'closed', label: 'Closed', count: summary.closed, icon: Archive },
  ];

  const priorityFilters = [
    { value: 'all', label: 'All Priorities' },
    { value: 'critical', label: 'Critical' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
    
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-900">Equipment Maintenance Reports</h1>
            <p className="text-gray-600 text-sm">
              Complete traceability from initial report to final handover
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleCreateReport()}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              New Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {statusFilters.map((filter) => {
            const IconComponent = filter.icon || AlertCircle;
            return (
              <div
                key={filter.value}
                className={`bg-white p-3 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${
                  statusFilter === filter.value ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200'
                }`}
                onClick={() => setStatusFilter(filter.value as Report['status'] | 'all')}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-bold text-gray-900">{filter.count}</div>
                    <div className="text-xs text-gray-600 truncate">{filter.label}</div>
                  </div>
                  <IconComponent className={`w-5 h-5 ${
                    filter.value === 'open' ? 'text-red-500' :
                    filter.value === 'in_progress' ? 'text-blue-500' :
                    filter.value === 'diagnosis' ? 'text-purple-500' :
                    filter.value === 'repair' ? 'text-orange-500' :
                    filter.value === 'testing' ? 'text-indigo-500' :
                    filter.value === 'resolved' ? 'text-green-500' :
                    'text-gray-500'
                  }`} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-col md:flex-row gap-4">
  
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search reports by equipment, reporter, technician, or issue..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>
            </div>


            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as Report['status'] | 'all')}
                className="block w-full md:w-40 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              >
                {statusFilters.map(filter => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label} ({filter.count})
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as Report['priority'] | 'all')}
                className="block w-full md:w-40 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              >
                {priorityFilters.map(filter => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(searchTerm || statusFilter !== 'all' || priorityFilter !== 'all') && (
            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="text-gray-600">Active filters:</span>
              {searchTerm && (
                <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                  Search: &quot;{searchTerm}&quot;
                  <button onClick={() => setSearchTerm('')} className="hover:text-blue-900">×</button>
                </span>
              )}
              {statusFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                  Status: {statusFilter}
                  <button onClick={() => setStatusFilter('all')} className="hover:text-blue-900">×</button>
                </span>
              )}
              {priorityFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                  Priority: {priorityFilter}
                  <button onClick={() => setPriorityFilter('all')} className="hover:text-blue-900">×</button>
                </span>
              )}
              <Button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setPriorityFilter('all');
                }}
                className="text-blue-600 hover:text-blue-800 underline text-xs"
              >
                Clear all
              </Button>
            </div>
          )}
        </div>


        <ReportsTable
          reports={filteredReports}
          onEdit={handleEditReport}
          onDelete={handleDeleteReport}
          onView={setPreviewReport}
          onAddDiagnostic={handleAddDiagnostic}
          onAddRepair={handleAddRepair}
          onHandover={handleHandover}
          deleteLoading={deleteLoading}
        />


        {previewReport && (
          <ReportPreview
            report={previewReport}
            onDelete={handleDeleteReport}
            onClose={() => setPreviewReport(null)}
          />
        )}

        <EquipmentModal
          isOpen={activeModal === 'report'}
          onClose={() => {
            setActiveModal(null);
            setSelectedReport(null);
            setSelectedEquipment(null);
          }}
          title={selectedReport ? 'Maintenance Report Details' : 'Create New Report'}
          subtitle={selectedReport ? 'Complete traceability from report to handover' : 'Report an equipment issue and track the complete maintenance lifecycle'}
          size="xl"
        >
          <ReportForm
            equipment={selectedEquipment || undefined}
            report={selectedReport || undefined}
            onSubmit={handleSubmitReport}
            onCancel={() => {
              setActiveModal(null);
              setSelectedReport(null);
              setSelectedEquipment(null);
            }}
            allEquipment={equipment}
          />
        </EquipmentModal>


        <EquipmentModal
          isOpen={activeModal === 'diagnostic'}
          onClose={() => {
            setActiveModal(null);
            setSelectedReport(null);
          }}
          title="Add Diagnostic Report"
          subtitle="Record findings and recommendations for equipment diagnosis"
          size="lg"
        >
          {selectedReport && (
            <DiagnosticForm
              reportId={selectedReport.id}
              equipmentName={selectedReport.equipmentName}
              onSubmit={handleSubmitDiagnostic}
              onCancel={() => {
                setActiveModal(null);
                setSelectedReport(null);
              }}
            />
          )}
        </EquipmentModal>


        <EquipmentModal
          isOpen={activeModal === 'repair'}
          onClose={() => {
            setActiveModal(null);
            setSelectedReport(null);
          }}
          title="Log Repair Action"
          subtitle="Record repair work performed, parts used, and costs"
          size="lg"
        >
          {selectedReport && (
            <RepairForm
              reportId={selectedReport.id}
              equipmentName={selectedReport.equipmentName}
              onSubmit={handleSubmitRepair}
              onCancel={() => {
                setActiveModal(null);
                setSelectedReport(null);
              }}
            />
          )}
        </EquipmentModal>


        <EquipmentModal
          isOpen={activeModal === 'handover'}
          onClose={() => {
            setActiveModal(null);
            setSelectedReport(null);
          }}
          title="Equipment Handover"
          subtitle="Complete the maintenance process by handing over equipment to the user"
          size="lg"
        >
          {selectedReport && (
            <HandoverForm
              reportId={selectedReport.id}
              equipmentName={selectedReport.equipmentName}
              onSubmit={handleSubmitHandover}
              onCancel={() => {
                setActiveModal(null);
                setSelectedReport(null);
              }}
            />
          )}
        </EquipmentModal>
      </div>
    </div>
  );
}