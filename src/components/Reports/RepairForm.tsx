import { useState } from 'react';
import { RepairAction, PartUsage } from '@/types/equipment';
import { User, Calendar, Clock, Package, Plus, Trash2, Users } from 'lucide-react';

interface RepairFormProps {
  reportId: string;
  equipmentName: string;
  onSubmit: (repair: Omit<RepairAction, 'id'>) => void;
  onCancel: () => void;
  loading?: boolean;
}

export const RepairForm: React.FC<RepairFormProps> = ({

  equipmentName,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    technician: '',
    assignedTo: '', // New field for assigned engineer
    action: '',
    notes: '', // Changed from optional to required
    hoursWorked: '',
  });

  const [partsUsed, setPartsUsed] = useState<Omit<PartUsage, 'id'>[]>([
    { partName: '', partNumber: '', quantity: 1 }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePartChange = (index: number, field: keyof Omit<PartUsage, 'id'>, value: string | number) => {
    const updatedParts = [...partsUsed];
    updatedParts[index] = { 
      ...updatedParts[index], 
      [field]: value 
    };
    setPartsUsed(updatedParts);
  };

  const addPart = () => {
    setPartsUsed(prev => [...prev, { 
      partName: '', 
      partNumber: '', 
      quantity: 1
    }]);
  };

  const removePart = (index: number) => {
    if (partsUsed.length > 1) {
      setPartsUsed(prev => prev.filter((_, i) => i !== index));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.technician.trim()) {
      newErrors.technician = 'Technician name is required';
    }

    if (!formData.assignedTo.trim()) {
      newErrors.assignedTo = 'Assigned engineer is required';
    }

    if (!formData.action.trim()) {
      newErrors.action = 'Repair action description is required';
    }

    if (!formData.notes.trim()) {
      newErrors.notes = 'Notes are required';
    }

    if (!formData.hoursWorked || parseFloat(formData.hoursWorked) <= 0) {
      newErrors.hoursWorked = 'Valid hours worked is required';
    }

    // Validate parts
    partsUsed.forEach((part, index) => {
      if (part.partName.trim() && (!part.quantity || part.quantity <= 0)) {
        newErrors[`part_${index}_quantity`] = 'Valid quantity is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Generate IDs for parts when submitting
    const partsWithIds: PartUsage[] = partsUsed
      .filter(part => part.partName.trim() !== '')
      .map(part => ({
        ...part,
        id: crypto.randomUUID(), // Generate ID for each part
      }));

    const submitData: Omit<RepairAction, 'id'> = {
      date: new Date(formData.date),
      technician: formData.technician,
      assignedTo: formData.assignedTo, // Include assigned engineer
      action: formData.action,
      notes: formData.notes, // Now required
      hoursWorked: parseFloat(formData.hoursWorked),
      partsUsed: partsWithIds,
    };

    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-amber-900 mb-2">Repair Action</h3>
        <p className="text-amber-700 text-sm">Equipment: {equipmentName}</p>
        <p className="text-amber-700 text-sm">Complete repair work and track parts usage</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Repair Date */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700">
            Repair Date *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              id="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Technician */}
        <div>
          <label htmlFor="technician" className="block text-sm font-medium text-gray-700">
            Technician *
          </label>
          <div className="mt-1 relative">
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
              } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter technician name"
            />
          </div>
          {errors.technician && (
            <p className="mt-1 text-sm text-red-600">{errors.technician}</p>
          )}
        </div>

        {/* Assigned To (Engineer) */}
        <div>
          <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700">
            Assigned Engineer *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Users className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              id="assignedTo"
              value={formData.assignedTo}
              onChange={(e) => handleChange('assignedTo', e.target.value)}
              className={`pl-10 block w-full rounded-lg border ${
                errors.assignedTo ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter assigned engineer name"
            />
          </div>
          {errors.assignedTo && (
            <p className="mt-1 text-sm text-red-600">{errors.assignedTo}</p>
          )}
        </div>

        {/* Hours Worked */}
        <div>
          <label htmlFor="hoursWorked" className="block text-sm font-medium text-gray-700">
            Hours Worked *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Clock className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="number"
              id="hoursWorked"
              value={formData.hoursWorked}
              onChange={(e) => handleChange('hoursWorked', e.target.value)}
              className={`pl-10 block w-full rounded-lg border ${
                errors.hoursWorked ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="0.0"
              step="0.5"
              min="0"
            />
          </div>
          {errors.hoursWorked && (
            <p className="mt-1 text-sm text-red-600">{errors.hoursWorked}</p>
          )}
        </div>
      </div>

      {/* Repair Action */}
      <div>
        <label htmlFor="action" className="block text-sm font-medium text-gray-700">
          Repair Action Performed *
        </label>
        <textarea
          id="action"
          rows={4}
          value={formData.action}
          onChange={(e) => handleChange('action', e.target.value)}
          className={`mt-1 block w-full rounded-lg border ${
            errors.action ? 'border-red-300' : 'border-gray-300'
          } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Describe the repair work performed in detail. Include specific procedures, adjustments made, and any challenges encountered..."
        />
        {errors.action && (
          <p className="mt-1 text-sm text-red-600">{errors.action}</p>
        )}
      </div>

      {/* Parts Used */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Parts Used
          </label>
          <button
            type="button"
            onClick={addPart}
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            Add Part
          </button>
        </div>

        <div className="space-y-4">
          {partsUsed.map((part, index) => (
            <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">Part #{index + 1}</h4>
                {partsUsed.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePart(index)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Part Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Part Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Package className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={part.partName}
                      onChange={(e) => handlePartChange(index, 'partName', e.target.value)}
                      className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="Enter part name"
                    />
                  </div>
                </div>

                {/* Part Number */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Part Number
                  </label>
                  <input
                    type="text"
                    value={part.partNumber}
                    onChange={(e) => handlePartChange(index, 'partNumber', e.target.value)}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Enter part number"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    value={part.quantity}
                    onChange={(e) => handlePartChange(index, 'quantity', parseInt(e.target.value) || 1)}
                    className={`block w-full rounded-lg border ${
                      errors[`part_${index}_quantity`] ? 'border-red-300' : 'border-gray-300'
                    } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm`}
                    min="1"
                  />
                  {errors[`part_${index}_quantity`] && (
                    <p className="mt-1 text-xs text-red-600">{errors[`part_${index}_quantity`]}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Additional Notes *
        </label>
        <textarea
          id="notes"
          rows={3}
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          className={`mt-1 block w-full rounded-lg border ${
            errors.notes ? 'border-red-300' : 'border-gray-300'
          } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Any additional notes, observations, or recommendations for future maintenance..."
        />
        {errors.notes && (
          <p className="mt-1 text-sm text-red-600">{errors.notes}</p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 text-sm font-medium text-white bg-amber-600 border border-transparent rounded-lg shadow-sm hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 transition-colors"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Log Repair Action'}
        </button>
      </div>
    </form>
  );
};