import { useState, useEffect } from 'react';
import { Report, Equipment, DiagnosticEntry } from '@/types/equipment';
import { AlertCircle, Calendar, User, Search, Package, CheckCircle, TestTube, Plus, Trash2, Clock } from 'lucide-react';

interface ReportFormProps {
  equipment?: Equipment;
  report?: Report;
  onSubmit: (data: Omit<Report, 'id'>) => void;
  onCancel: () => void;
  loading?: boolean;
  allEquipment?: Equipment[];
}

export const ReportForm: React.FC<ReportFormProps> = ({
  equipment,
  report,
  onSubmit,
  onCancel,
  loading = false,
  allEquipment = [],
}) => {
  const [formData, setFormData] = useState({
    equipmentId: equipment?.id || '',
    equipmentName: equipment?.equipmentName || '',
    reportDate: new Date().toISOString().split('T')[0],
    reportedBy: '',
    issue: '',
    priority: 'medium' as Report['priority'],
    status: 'open' as Report['status'],
    resolution: '',
    resolvedDate: '',
    assignedTechnician: '',
    estimatedCompletion: '',
  });

  const [diagnostics, setDiagnostics] = useState<Omit<DiagnosticEntry, 'id'>[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showEquipmentSearch, setShowEquipmentSearch] = useState(false);
  const [equipmentSearch, setEquipmentSearch] = useState('');

  useEffect(() => {
    if (report) {
      setFormData({
        equipmentId: report.equipmentId,
        equipmentName: report.equipmentName,
        reportDate: report.reportDate.toISOString().split('T')[0],
        reportedBy: report.reportedBy,
        issue: report.issue,
        priority: report.priority,
        status: report.status,
        resolution: report.resolution || '',
        resolvedDate: report.resolvedDate ? report.resolvedDate.toISOString().split('T')[0] : '',
        assignedTechnician: report.assignedTechnician || '',
        estimatedCompletion: report.estimatedCompletion ? report.estimatedCompletion.toISOString().split('T')[0] : '',
      });
      // Initialize diagnostics from existing report (remove id for form state)
      setDiagnostics(report.diagnostics?.map(d => ({
        date: d.date,
        technician: d.technician,
        findings: d.findings,
        recommendations: d.recommendations,
        partsRequired: d.partsRequired || [],
        estimatedTime: d.estimatedTime,
      })) || []);
    } else if (equipment) {
      setFormData(prev => ({
        ...prev,
        equipmentId: equipment.id,
        equipmentName: equipment.equipmentName,
      }));
    }
  }, [report, equipment]);

  // Auto-set resolved date when status changes to resolved/closed
  useEffect(() => {
    if ((formData.status === 'resolved' || formData.status === 'closed') && !formData.resolvedDate) {
      setFormData(prev => ({
        ...prev,
        resolvedDate: new Date().toISOString().split('T')[0]
      }));
    }
  }, [formData.resolvedDate, formData.status]);

  // Add empty diagnostic when status changes to diagnosis/in_progress and no diagnostics exist
  useEffect(() => {
    if ((formData.status === 'diagnosis' || formData.status === 'in_progress') && diagnostics.length === 0) {
      addDiagnostic();
    }
  }, [diagnostics.length, formData.status]);

  const filteredEquipment = allEquipment.filter(eq =>
    eq.equipmentName.toLowerCase().includes(equipmentSearch.toLowerCase()) ||
    eq.equipmentId.toLowerCase().includes(equipmentSearch.toLowerCase()) ||
    eq.model.toLowerCase().includes(equipmentSearch.toLowerCase())
  );

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleEquipmentSelect = (selectedEquipment: Equipment) => {
    setFormData(prev => ({
      ...prev,
      equipmentId: selectedEquipment.id,
      equipmentName: selectedEquipment.equipmentName,
    }));
    setShowEquipmentSearch(false);
    setEquipmentSearch('');
  };

  // Diagnostic Management
  const addDiagnostic = () => {
    const newDiagnostic: Omit<DiagnosticEntry, 'id'> = {
      date: new Date(),
      technician: '',
      findings: '',
      recommendations: '',
      partsRequired: [''],
      estimatedTime: '',
    };
    setDiagnostics(prev => [...prev, newDiagnostic]);
  };

  const updateDiagnostic = (index: number, field: string, value: string | string[] | Date) => {
    const updatedDiagnostics = [...diagnostics];
    updatedDiagnostics[index] = {
      ...updatedDiagnostics[index],
      [field]: value
    };
    setDiagnostics(updatedDiagnostics);
  };

  const removeDiagnostic = (index: number) => {
    if (diagnostics.length > 1) {
      setDiagnostics(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handlePartChange = (diagnosticIndex: number, partIndex: number, value: string) => {
    const updatedDiagnostics = [...diagnostics];
    const parts = [...(updatedDiagnostics[diagnosticIndex].partsRequired || [])];
    parts[partIndex] = value;
    updatedDiagnostics[diagnosticIndex].partsRequired = parts;
    setDiagnostics(updatedDiagnostics);
  };

  const addPart = (diagnosticIndex: number) => {
    const updatedDiagnostics = [...diagnostics];
    const parts = [...(updatedDiagnostics[diagnosticIndex].partsRequired || []), ''];
    updatedDiagnostics[diagnosticIndex].partsRequired = parts;
    setDiagnostics(updatedDiagnostics);
  };

  const removePart = (diagnosticIndex: number, partIndex: number) => {
    const updatedDiagnostics = [...diagnostics];
    const parts = updatedDiagnostics[diagnosticIndex].partsRequired?.filter((_, i) => i !== partIndex) || [];
    updatedDiagnostics[diagnosticIndex].partsRequired = parts;
    setDiagnostics(updatedDiagnostics);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.equipmentId.trim()) {
      newErrors.equipmentId = 'Equipment selection is required';
    }

    if (!formData.reportedBy.trim()) {
      newErrors.reportedBy = 'Reporter name is required';
    }

    if (!formData.issue.trim()) {
      newErrors.issue = 'Issue description is required';
    }

    // Validate diagnostics when in diagnosis/in_progress status
    if ((formData.status === 'diagnosis' || formData.status === 'in_progress') && diagnostics.length > 0) {
      diagnostics.forEach((diagnostic, index) => {
        if (!diagnostic.technician.trim()) {
          newErrors[`diagnostic_${index}_technician`] = `Technician name is required for diagnosis ${index + 1}`;
        }
        if (!diagnostic.findings.trim()) {
          newErrors[`diagnostic_${index}_findings`] = `Findings are required for diagnosis ${index + 1}`;
        }
        if (!diagnostic.recommendations.trim()) {
          newErrors[`diagnostic_${index}_recommendations`] = `Recommendations are required for diagnosis ${index + 1}`;
        }
      });
    }

    if ((formData.status === 'resolved' || formData.status === 'closed') && !formData.resolution.trim()) {
      newErrors.resolution = 'Resolution is required when status is resolved or closed';
    }

    if ((formData.status === 'resolved' || formData.status === 'closed') && !formData.resolvedDate) {
      newErrors.resolvedDate = 'Resolved date is required when status is resolved or closed';
    }

    // Validate that resolved date is not before report date
    if (formData.resolvedDate && formData.reportDate) {
      const reportDate = new Date(formData.reportDate);
      const resolvedDate = new Date(formData.resolvedDate);
      if (resolvedDate < reportDate) {
        newErrors.resolvedDate = 'Resolved date cannot be before report date';
      }
    }

    // Validate estimated completion date
    if (formData.estimatedCompletion && formData.reportDate) {
      const reportDate = new Date(formData.reportDate);
      const estimatedCompletion = new Date(formData.estimatedCompletion);
      if (estimatedCompletion < reportDate) {
        newErrors.estimatedCompletion = 'Estimated completion cannot be before report date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Generate IDs for diagnostics when submitting
    const diagnosticsWithIds: DiagnosticEntry[] = diagnostics.map((diagnostic, index) => ({
      id: report?.diagnostics?.[index]?.id || `temp-${Date.now()}-${index}`, // Use existing ID or generate temp ID
      date: diagnostic.date,
      technician: diagnostic.technician,
      findings: diagnostic.findings,
      recommendations: diagnostic.recommendations,
      partsRequired: diagnostic.partsRequired?.filter(part => part.trim() !== '') || [],
      estimatedTime: diagnostic.estimatedTime,
    }));

    const submitData: Omit<Report, 'id'> = {
      equipmentId: formData.equipmentId,
      equipmentName: formData.equipmentName,
      reportDate: new Date(formData.reportDate),
      reportedBy: formData.reportedBy,
      issue: formData.issue,
      priority: formData.priority,
      status: formData.status,
      resolution: formData.resolution || undefined,
      resolvedDate: formData.resolvedDate ? new Date(formData.resolvedDate) : undefined,
      diagnostics: diagnosticsWithIds,
      repairActions: report?.repairActions || [],
      assignedTechnician: formData.assignedTechnician || undefined,
      estimatedCompletion: formData.estimatedCompletion ? new Date(formData.estimatedCompletion) : undefined,
      actualCompletion: report?.actualCompletion || undefined,
      handover: report?.handover || undefined,
    };

    onSubmit(submitData);
  };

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
      case 'repair': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'testing': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'resolved': return 'bg-green-50 text-green-700 border-green-200';
      case 'closed': return 'bg-gray-50 text-gray-700 border-gray-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const showDiagnosticsSection = formData.status === 'diagnosis' || formData.status === 'in_progress' || diagnostics.length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Equipment Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Equipment *
        </label>
        
        {formData.equipmentId ? (
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Package className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{formData.equipmentName}</div>
                  <div className="text-sm text-gray-500">ID: {formData.equipmentId}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormData(prev => ({ ...prev, equipmentId: '', equipmentName: '' }));
                  setShowEquipmentSearch(true);
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Change
              </button>
            </div>
          </div>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEquipmentSearch(true)}
              className="w-full p-3 border border-gray-300 rounded-lg text-left hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <div className="flex items-center text-gray-500">
                <Search className="h-4 w-4 mr-2" />
                Select equipment to report...
              </div>
            </button>
            {errors.equipmentId && (
              <p className="mt-1 text-sm text-red-600">{errors.equipmentId}</p>
            )}
          </div>
        )}

        {showEquipmentSearch && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg w-full max-w-md max-h-96 overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-900">Select Equipment</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEquipmentSearch(false);
                      setEquipmentSearch('');
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search equipment by name, ID, or model..."
                    value={equipmentSearch}
                    onChange={(e) => setEquipmentSearch(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="overflow-y-auto max-h-64">
                {filteredEquipment.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No equipment found
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {filteredEquipment.map((eq) => (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => handleEquipmentSelect(eq)}
                        className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0 h-8 w-8 bg-blue-100 rounded flex items-center justify-center">
                            <Package className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900 truncate">
                              {eq.equipmentName}
                            </div>
                            <div className="text-sm text-gray-500 truncate">
                              {eq.equipmentId} • {eq.model} • {eq.department}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Report Date */}
        <div>
          <label htmlFor="reportDate" className="block text-sm font-medium text-gray-700">
            Report Date *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              id="reportDate"
              value={formData.reportDate}
              onChange={(e) => handleChange('reportDate', e.target.value)}
              className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Reported By */}
        <div>
          <label htmlFor="reportedBy" className="block text-sm font-medium text-gray-700">
            Reported By *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              id="reportedBy"
              value={formData.reportedBy}
              onChange={(e) => handleChange('reportedBy', e.target.value)}
              className={`pl-10 block w-full rounded-lg border ${
                errors.reportedBy ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter reporter name"
            />
          </div>
          {errors.reportedBy && (
            <p className="mt-1 text-sm text-red-600">{errors.reportedBy}</p>
          )}
        </div>

        {/* Priority */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
            Priority *
          </label>
          <select
            id="priority"
            value={formData.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          {formData.priority && (
            <div className="mt-2">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(formData.priority)}`}>
                {formData.priority.toUpperCase()} PRIORITY
              </span>
            </div>
          )}
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Status *
          </label>
          <select
            id="status"
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="diagnosis">Diagnosis</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          {formData.status && (
            <div className="mt-2">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(formData.status)}`}>
                {formData.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Issue Description */}
      <div>
        <label htmlFor="issue" className="block text-sm font-medium text-gray-700">
          Issue Description *
        </label>
        <div className="mt-1 relative">
          <div className="absolute top-3 left-3">
            <AlertCircle className="h-4 w-4 text-gray-400" />
          </div>
          <textarea
            id="issue"
            rows={4}
            value={formData.issue}
            onChange={(e) => handleChange('issue', e.target.value)}
            className={`pl-10 block w-full rounded-lg border ${
              errors.issue ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="Describe the issue in detail. Be specific about what's not working, error messages, and when the issue started..."
          />
        </div>
        {errors.issue && (
          <p className="mt-1 text-sm text-red-600">{errors.issue}</p>
        )}
      </div>

      {/* Assigned Technician & Estimated Completion */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="assignedTechnician" className="block text-sm font-medium text-gray-700">
            Assigned Technician
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              id="assignedTechnician"
              value={formData.assignedTechnician}
              onChange={(e) => handleChange('assignedTechnician', e.target.value)}
              className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Assign to technician"
            />
          </div>
        </div>

        <div>
          <label htmlFor="estimatedCompletion" className="block text-sm font-medium text-gray-700">
            Estimated Completion
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              id="estimatedCompletion"
              value={formData.estimatedCompletion}
              onChange={(e) => handleChange('estimatedCompletion', e.target.value)}
              className={`pl-10 block w-full rounded-lg border ${
                errors.estimatedCompletion ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
          </div>
          {errors.estimatedCompletion && (
            <p className="mt-1 text-sm text-red-600">{errors.estimatedCompletion}</p>
          )}
        </div>
      </div>

      {/* Dynamic Diagnostics Section */}
      {showDiagnosticsSection && (
        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <TestTube className="h-5 w-5 text-purple-500" />
              Diagnostic Findings
            </h3>
            <button
              type="button"
              onClick={addDiagnostic}
              className="inline-flex items-center gap-2 bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              Add Diagnosis
            </button>
          </div>

          <div className="space-y-6">
            {diagnostics.map((diagnostic, index) => (
              <div key={index} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-purple-900">
                    Diagnosis #{index + 1}
                  </h4>
                  {diagnostics.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDiagnostic(index)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {/* Diagnostic Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Diagnostic Date
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Calendar className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="date"
                        value={diagnostic.date ? new Date(diagnostic.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                        onChange={(e) => updateDiagnostic(index, 'date', new Date(e.target.value))}
                        className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Technician */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Engineer/Technician *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={diagnostic.technician}
                        onChange={(e) => updateDiagnostic(index, 'technician', e.target.value)}
                        className={`pl-10 block w-full rounded-lg border ${
                          errors[`diagnostic_${index}_technician`] ? 'border-red-300' : 'border-gray-300'
                        } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        placeholder="Enter engineer name"
                      />
                    </div>
                    {errors[`diagnostic_${index}_technician`] && (
                      <p className="mt-1 text-sm text-red-600">{errors[`diagnostic_${index}_technician`]}</p>
                    )}
                  </div>
                </div>

                {/* Estimated Time */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estimated Repair Time
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Clock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={diagnostic.estimatedTime || ''}
                      onChange={(e) => updateDiagnostic(index, 'estimatedTime', e.target.value)}
                      className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 2-3 days, 4 hours"
                    />
                  </div>
                </div>

                {/* Findings */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Diagnostic Findings *
                  </label>
                  <textarea
                    rows={3}
                    value={diagnostic.findings}
                    onChange={(e) => updateDiagnostic(index, 'findings', e.target.value)}
                    className={`block w-full rounded-lg border ${
                      errors[`diagnostic_${index}_findings`] ? 'border-red-300' : 'border-gray-300'
                    } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="Describe what was found during diagnosis, including tests performed and results..."
                  />
                  {errors[`diagnostic_${index}_findings`] && (
                    <p className="mt-1 text-sm text-red-600">{errors[`diagnostic_${index}_findings`]}</p>
                  )}
                </div>

                {/* Recommendations */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Recommendations & Next Steps *
                  </label>
                  <textarea
                    rows={3}
                    value={diagnostic.recommendations}
                    onChange={(e) => updateDiagnostic(index, 'recommendations', e.target.value)}
                    className={`block w-full rounded-lg border ${
                      errors[`diagnostic_${index}_recommendations`] ? 'border-red-300' : 'border-gray-300'
                    } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="Provide recommendations for repair, required parts, and procedures..."
                  />
                  {errors[`diagnostic_${index}_recommendations`] && (
                    <p className="mt-1 text-sm text-red-600">{errors[`diagnostic_${index}_recommendations`]}</p>
                  )}
                </div>

                {/* Parts Required */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Parts Required
                  </label>
                  <div className="space-y-2">
                    {diagnostic.partsRequired?.map((part, partIndex) => (
                      <div key={partIndex} className="flex gap-2">
                        <div className="flex-1 relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Package className="h-4 w-4 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            value={part}
                            onChange={(e) => handlePartChange(index, partIndex, e.target.value)}
                            className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter part name or number"
                          />
                        </div>
                        {diagnostic.partsRequired && diagnostic.partsRequired.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePart(index, partIndex)}
                            className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg border border-red-200 transition-colors"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addPart(index)}
                      className="inline-flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors text-sm"
                    >
                      <Package className="h-4 w-4" />
                      Add Another Part
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resolution Section (only for resolved/closed status) */}
      {(formData.status === 'resolved' || formData.status === 'closed') && (
        <div className="border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Resolution Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="resolvedDate" className="block text-sm font-medium text-gray-700">
                Resolved Date *
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="date"
                  id="resolvedDate"
                  value={formData.resolvedDate}
                  onChange={(e) => handleChange('resolvedDate', e.target.value)}
                  className={`pl-10 block w-full rounded-lg border ${
                    errors.resolvedDate ? 'border-red-300' : 'border-gray-300'
                  } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              {errors.resolvedDate && (
                <p className="mt-1 text-sm text-red-600">{errors.resolvedDate}</p>
              )}
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => handleChange('resolvedDate', new Date().toISOString().split('T')[0])}
                className="px-4 py-2.5 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              >
                Set to Today
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="resolution" className="block text-sm font-medium text-gray-700">
              Resolution Summary *
            </label>
            <textarea
              id="resolution"
              rows={4}
              value={formData.resolution}
              onChange={(e) => handleChange('resolution', e.target.value)}
              className={`mt-1 block w-full rounded-lg border ${
                errors.resolution ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Describe how the issue was resolved, including actual parts replaced and work performed..."
            />
            {errors.resolution && (
              <p className="mt-1 text-sm text-red-600">{errors.resolution}</p>
            )}
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
          disabled={loading}
        >
          {loading ? 'Saving...' : report ? 'Update Report' : 'Create Report'}
        </button>
      </div>
    </form>
  );
};