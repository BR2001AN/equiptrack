import { useState } from 'react';
import { DiagnosticEntry } from '@/types/equipment';
import { User, Calendar, Clock, Package, TestTube } from 'lucide-react';

interface DiagnosticFormProps {
  reportId: string;
  equipmentName: string;
  onSubmit: (diagnostic: Omit<DiagnosticEntry, 'id'>) => void;
  onCancel: () => void;
  loading?: boolean;
}

export const DiagnosticForm: React.FC<DiagnosticFormProps> = ({
  equipmentName,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    technician: '',
    findings: '',
    recommendations: '',
    partsRequired: [''],
    estimatedTime: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePartsChange = (index: number, value: string) => {
    const newParts = [...formData.partsRequired];
    newParts[index] = value;
    setFormData(prev => ({ ...prev, partsRequired: newParts }));
  };

  const addPart = () => {
    setFormData(prev => ({ 
      ...prev, 
      partsRequired: [...prev.partsRequired, ''] 
    }));
  };

  const removePart = (index: number) => {
    if (formData.partsRequired.length > 1) {
      const newParts = formData.partsRequired.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, partsRequired: newParts }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.technician.trim()) {
      newErrors.technician = 'Technician name is required';
    }

    if (!formData.findings.trim()) {
      newErrors.findings = 'Findings are required';
    }

    if (!formData.recommendations.trim()) {
      newErrors.recommendations = 'Recommendations are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submitData = {
      date: new Date(formData.date),
      technician: formData.technician,
      findings: formData.findings,
      recommendations: formData.recommendations,
      partsRequired: formData.partsRequired.filter(part => part.trim() !== ''),
      estimatedTime: formData.estimatedTime || undefined,
    };

    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <TestTube className="w-5 h-5 text-purple-600" />
          <div>
            <h3 className="text-lg font-semibold text-purple-900">Diagnostic Report</h3>
            <p className="text-purple-700 text-sm">Equipment: {equipmentName}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Date */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
            Diagnostic Date *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              id="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Technician */}
        <div>
          <label htmlFor="technician" className="block text-sm font-medium text-gray-700 mb-2">
            Technician/Engineer *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              id="technician"
              value={formData.technician}
              onChange={(e) => handleChange('technician', e.target.value)}
              className={`pl-10 block w-full rounded-lg border ${
                errors.technician ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter technician name"
            />
          </div>
          {errors.technician && (
            <p className="mt-1 text-sm text-red-600">{errors.technician}</p>
          )}
        </div>

        {/* Estimated Time */}
        <div>
          <label htmlFor="estimatedTime" className="block text-sm font-medium text-gray-700 mb-2">
            Estimated Repair Time
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Clock className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              id="estimatedTime"
              value={formData.estimatedTime}
              onChange={(e) => handleChange('estimatedTime', e.target.value)}
              className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 2-3 days, 4 hours"
            />
          </div>
        </div>
      </div>

      {/* Findings */}
      <div>
        <label htmlFor="findings" className="block text-sm font-medium text-gray-700 mb-2">
          Diagnostic Findings *
        </label>
        <textarea
          id="findings"
          rows={4}
          value={formData.findings}
          onChange={(e) => handleChange('findings', e.target.value)}
          className={`block w-full rounded-lg border ${
            errors.findings ? 'border-red-300' : 'border-gray-300'
          } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Describe what was found during diagnosis, including any tests performed and results..."
        />
        {errors.findings && (
          <p className="mt-1 text-sm text-red-600">{errors.findings}</p>
        )}
      </div>

      {/* Recommendations */}
      <div>
        <label htmlFor="recommendations" className="block text-sm font-medium text-gray-700 mb-2">
          Recommendations & Next Steps *
        </label>
        <textarea
          id="recommendations"
          rows={3}
          value={formData.recommendations}
          onChange={(e) => handleChange('recommendations', e.target.value)}
          className={`block w-full rounded-lg border ${
            errors.recommendations ? 'border-red-300' : 'border-gray-300'
          } px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Provide recommendations for repair, including required parts and procedures..."
        />
        {errors.recommendations && (
          <p className="mt-1 text-sm text-red-600">{errors.recommendations}</p>
        )}
      </div>

      {/* Parts Required */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Parts Required
        </label>
        <div className="space-y-3">
          {formData.partsRequired.map((part, index) => (
            <div key={index} className="flex gap-3">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Package className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={part}
                  onChange={(e) => handlePartsChange(index, e.target.value)}
                  className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2.5 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter part name or number"
                />
              </div>
              {formData.partsRequired.length > 1 && (
                <button
                  type="button"
                  onClick={() => removePart(index)}
                  className="px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg border border-red-200 transition-colors font-medium"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addPart}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors font-medium"
          >
            <Package className="h-4 w-4" />
            Add Another Part
          </button>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Add Diagnostic Report'}
        </button>
      </div>
    </form>
  );
};