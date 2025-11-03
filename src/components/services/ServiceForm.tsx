'use client';

import { useState, useEffect } from 'react';
import { Equipment, ServiceRecord } from '@/types/equipment';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { EquipmentModal } from '@/components/equipment/EquipmentModal';
import { Calendar, Wrench, User, FileText, Package, Calculator, Building, CheckCircle, XCircle } from 'lucide-react';

interface ServiceFormProps {
  isOpen: boolean;
  onClose: () => void;
  service?: ServiceRecord | null;
  equipment?: Equipment | null;
}

export const ServiceForm: React.FC<ServiceFormProps> = ({
  isOpen,
  onClose,
  service,
  equipment,
}) => {
  const { addService, updateService, equipment: allEquipment } = useEquipmentInventory();
  
  const [formData, setFormData] = useState({
    equipmentId: '',
    equipmentName: '',
    datePerformed: new Date().toISOString().split('T')[0],
    nextDueDate: '',
    performedBy: '',
    serviceType: 'preventive' as 'preventive' | 'corrective',
    description: '',
    partsReplaced: [''],
    notes: '',
    serviceInterval: 12 as 6 | 12 | 24,
    // New fields
    serviceProvider: 'internal' as 'internal' | 'external',
    company: '',
    assignedTo: '',
    status: 'pass' as 'pass' | 'fail',
    failureReason: '',
    missingParts: [''],
    toolsUsed: [''],
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [autoCalculate, setAutoCalculate] = useState(true);

  useEffect(() => {
    if (service) {
      setAutoCalculate(false);
      setFormData({
        equipmentId: service.equipmentId,
        equipmentName: service.equipmentName,
        datePerformed: new Date(service.datePerformed).toISOString().split('T')[0],
        nextDueDate: new Date(service.nextDueDate).toISOString().split('T')[0],
        performedBy: service.performedBy,
        serviceType: service.serviceType,
        description: service.description,
        partsReplaced: service.partsReplaced || [''],
        notes: service.notes || '',
        serviceInterval: 12,
        // New fields
        serviceProvider: service.serviceProvider || 'internal',
        company: service.company || '',
        assignedTo: service.assignedTo || service.performedBy,
        status: service.status || 'pass',
        failureReason: service.failureReason || '',
        missingParts: service.missingParts || [''],
        toolsUsed: service.toolsUsed || [''],
      });
    } else if (equipment) {
      setAutoCalculate(true);
      const nextDueDate = calculateNextDueDate(new Date(), equipment.serviceInterval || 12);
      
      setFormData({
        equipmentId: equipment.id,
        equipmentName: equipment.equipmentName,
        datePerformed: new Date().toISOString().split('T')[0],
        nextDueDate: nextDueDate.toISOString().split('T')[0],
        performedBy: '',
        serviceType: 'preventive',
        description: '',
        partsReplaced: [''],
        notes: '',
        serviceInterval: equipment.serviceInterval || 12,
        // New fields with defaults
        serviceProvider: 'internal',
        company: '',
        assignedTo: '',
        status: 'pass',
        failureReason: '',
        missingParts: [''],
        toolsUsed: [''],
      });
    } else {
      setAutoCalculate(true);
      const nextDueDate = calculateNextDueDate(new Date(), 12);
      
      setFormData({
        equipmentId: '',
        equipmentName: '',
        datePerformed: new Date().toISOString().split('T')[0],
        nextDueDate: nextDueDate.toISOString().split('T')[0],
        performedBy: '',
        serviceType: 'preventive',
        description: '',
        partsReplaced: [''],
        notes: '',
        serviceInterval: 12,
        // New fields with defaults
        serviceProvider: 'internal',
        company: '',
        assignedTo: '',
        status: 'pass',
        failureReason: '',
        missingParts: [''],
        toolsUsed: [''],
      });
    }
  }, [service, equipment, isOpen]);

  const calculateNextDueDate = (serviceDate: Date, interval: number): Date => {
    const nextDueDate = new Date(serviceDate);
    nextDueDate.setMonth(nextDueDate.getMonth() + interval);
    return nextDueDate;
  };

  useEffect(() => {
    if (autoCalculate && formData.datePerformed && formData.serviceInterval) {
      const serviceDate = new Date(formData.datePerformed);
      const nextDueDate = calculateNextDueDate(serviceDate, formData.serviceInterval);
      
      setFormData(prev => ({
        ...prev,
        nextDueDate: nextDueDate.toISOString().split('T')[0],
      }));
    }
  }, [formData.datePerformed, formData.serviceInterval, autoCalculate]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.equipmentId) newErrors.equipmentId = 'Equipment is required';
    if (!formData.datePerformed) newErrors.datePerformed = 'Service date is required';
    if (!formData.nextDueDate) newErrors.nextDueDate = 'Next due date is required';
    if (!formData.performedBy.trim()) newErrors.performedBy = 'Performed by is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.assignedTo.trim()) newErrors.assignedTo = 'Assigned to is required';
    
    // New validation rules
    if (formData.serviceProvider === 'external' && !formData.company.trim()) {
      newErrors.company = 'Company name is required for external services';
    }
    if (formData.status === 'fail' && !formData.failureReason.trim()) {
      newErrors.failureReason = 'Failure reason is required for failed services';
    }

    const serviceDate = new Date(formData.datePerformed);
    const nextDueDate = new Date(formData.nextDueDate);
    
    if (nextDueDate <= serviceDate) {
      newErrors.nextDueDate = 'Next due date must be after service date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);

    try {
      const serviceData = {
        equipmentId: formData.equipmentId,
        equipmentName: formData.equipmentName,
        datePerformed: new Date(formData.datePerformed),
        nextDueDate: new Date(formData.nextDueDate),
        performedBy: formData.performedBy.trim(),
        serviceType: formData.serviceType,
        description: formData.description.trim(),
        partsReplaced: formData.partsReplaced.filter(part => part.trim() !== ''),
        notes: formData.notes.trim(),
        // New fields
        serviceProvider: formData.serviceProvider,
        company: formData.company.trim(),
        assignedTo: formData.assignedTo.trim(),
        status: formData.status,
        failureReason: formData.failureReason.trim(),
        missingParts: formData.missingParts.filter(part => part.trim() !== ''),
        toolsUsed: formData.toolsUsed.filter(tool => tool.trim() !== ''),
      };

      if (service) {
        await updateService(service.id, serviceData);
      } else {
        await addService(serviceData);
      }

      onClose();
    } catch (error) {
      console.error('Error saving service:', error);
      setErrors({ submit: 'Failed to save service record' });
    } finally {
      setLoading(false);
    }
  };

  const handleEquipmentChange = (equipmentId: string) => {
    const selectedEquipment = allEquipment.find(eq => eq.id === equipmentId);
    if (selectedEquipment) {
      const serviceInterval = selectedEquipment.serviceInterval || 12;
      const nextDueDate = calculateNextDueDate(new Date(formData.datePerformed), serviceInterval);
      
      setFormData(prev => ({
        ...prev,
        equipmentId: selectedEquipment.id,
        equipmentName: selectedEquipment.equipmentName,
        serviceInterval: serviceInterval,
        nextDueDate: nextDueDate.toISOString().split('T')[0],
      }));
      setAutoCalculate(true);
    }
  };

  const handleServiceDateChange = (date: string) => {
    setFormData(prev => ({ ...prev, datePerformed: date }));
  };

  const handleServiceIntervalChange = (interval: number) => {
    setFormData(prev => ({ ...prev, serviceInterval: interval as 6 | 12 | 24 }));
    setAutoCalculate(true);
  };

  const handleNextDueDateChange = (date: string) => {
    setFormData(prev => ({ ...prev, nextDueDate: date }));
    setAutoCalculate(false);
  };

  const addArrayField = (field: 'partsReplaced' | 'missingParts' | 'toolsUsed') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], ''],
    }));
  };

  const removeArrayField = (field: 'partsReplaced' | 'missingParts' | 'toolsUsed', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const updateArrayField = (field: 'partsReplaced' | 'missingParts' | 'toolsUsed', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item),
    }));
  };

  const recalculateDueDate = () => {
    if (formData.datePerformed) {
      const serviceDate = new Date(formData.datePerformed);
      const nextDueDate = calculateNextDueDate(serviceDate, formData.serviceInterval);
      
      setFormData(prev => ({
        ...prev,
        nextDueDate: nextDueDate.toISOString().split('T')[0],
      }));
      setAutoCalculate(true);
    }
  };

  return (
    <EquipmentModal
      isOpen={isOpen}
      onClose={onClose}
      title={service ? 'Edit Service Record' : 'Add Service Record'}
      subtitle={service ? `Update service for ${service.equipmentName}` : 'Create a new service record'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Equipment Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Equipment *
          </label>
          <select
            value={formData.equipmentId}
            onChange={(e) => handleEquipmentChange(e.target.value)}
            disabled={!!equipment || !!service}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Select Equipment</option>
            {allEquipment.map(eq => (
              <option key={eq.id} value={eq.id}>
                {eq.equipmentName} ({eq.equipmentId}) - {eq.serviceInterval} months
              </option>
            ))}
          </select>
          {errors.equipmentId && (
            <p className="mt-1 text-sm text-red-600">{errors.equipmentId}</p>
          )}
        </div>

        {/* Service Provider and Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Service Provider */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building className="w-4 h-4 inline mr-1" />
              Service Provider *
            </label>
            <select
              value={formData.serviceProvider}
              onChange={(e) => setFormData(prev => ({ ...prev, serviceProvider: e.target.value as 'internal' | 'external' }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="internal">Internal</option>
              <option value="external">External</option>
            </select>
          </div>

          {/* Service Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status *
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="pass"
                  checked={formData.status === 'pass'}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'pass' | 'fail' }))}
                  className="mr-2 text-green-600 focus:ring-green-500"
                />
                <CheckCircle className="w-4 h-4 text-green-600 mr-1" />
                <span className="text-sm text-gray-700">Pass</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="fail"
                  checked={formData.status === 'fail'}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'pass' | 'fail' }))}
                  className="mr-2 text-red-600 focus:ring-red-500"
                />
                <XCircle className="w-4 h-4 text-red-600 mr-1" />
                <span className="text-sm text-gray-700">Fail</span>
              </label>
            </div>
          </div>
        </div>

        {/* Company Field (Conditional) */}
        {formData.serviceProvider === 'external' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building className="w-4 h-4 inline mr-1" />
              Company Name *
            </label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
              placeholder="Enter company name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.company && (
              <p className="mt-1 text-sm text-red-600">{errors.company}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Service Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Service Date *
            </label>
            <input
              type="date"
              value={formData.datePerformed}
              onChange={(e) => handleServiceDateChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.datePerformed && (
              <p className="mt-1 text-sm text-red-600">{errors.datePerformed}</p>
            )}
          </div>

          {/* Service Interval */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calculator className="w-4 h-4 inline mr-1" />
              Service Interval *
            </label>
            <select
              value={formData.serviceInterval}
              onChange={(e) => handleServiceIntervalChange(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value={6}>6 Months</option>
              <option value={12}>12 Months</option>
              <option value={24}>24 Months</option>
            </select>
          </div>
        </div>

        {/* Next Due Date with Recalculate Button */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              <Calendar className="w-4 h-4 inline mr-1" />
              Next Due Date *
            </label>
            <button
              type="button"
              onClick={recalculateDueDate}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
            >
              <Calculator className="w-4 h-4" />
              Recalculate
            </button>
          </div>
          <input
            type="date"
            value={formData.nextDueDate}
            onChange={(e) => handleNextDueDateChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {errors.nextDueDate && (
            <p className="mt-1 text-sm text-red-600">{errors.nextDueDate}</p>
          )}
          {autoCalculate && (
            <p className="mt-1 text-xs text-green-600">
              ✓ Automatically calculated based on service date and interval
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Performed By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Performed By *
            </label>
            <input
              type="text"
              value={formData.performedBy}
              onChange={(e) => setFormData(prev => ({ ...prev, performedBy: e.target.value }))}
              placeholder="Enter technician name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.performedBy && (
              <p className="mt-1 text-sm text-red-600">{errors.performedBy}</p>
            )}
          </div>

          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Assigned To *
            </label>
            <input
              type="text"
              value={formData.assignedTo}
              onChange={(e) => setFormData(prev => ({ ...prev, assignedTo: e.target.value }))}
              placeholder="Enter assigned person name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.assignedTo && (
              <p className="mt-1 text-sm text-red-600">{errors.assignedTo}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Service Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Wrench className="w-4 h-4 inline mr-1" />
              Service Type *
            </label>
            <select
              value={formData.serviceType}
              onChange={(e) => setFormData(prev => ({ ...prev, serviceType: e.target.value as 'preventive' | 'corrective' }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="preventive">Preventive Maintenance</option>
              <option value="corrective">Corrective Maintenance</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe the service performed..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
          )}
        </div>

        {/* Failure Reason (Conditional) */}
        {formData.status === 'fail' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <XCircle className="w-4 h-4 inline mr-1 text-red-600" />
              Failure Reason *
            </label>
            <textarea
              value={formData.failureReason}
              onChange={(e) => setFormData(prev => ({ ...prev, failureReason: e.target.value }))}
              placeholder="Explain why the service failed..."
              rows={2}
              className="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
            {errors.failureReason && (
              <p className="mt-1 text-sm text-red-600">{errors.failureReason}</p>
            )}
          </div>
        )}

        {/* Parts Replaced */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Package className="w-4 h-4 inline mr-1" />
            Parts Replaced
          </label>
          <div className="space-y-2">
            {formData.partsReplaced.map((part, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={part}
                  onChange={(e) => updateArrayField('partsReplaced', index, e.target.value)}
                  placeholder="Enter part name/number"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {formData.partsReplaced.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayField('partsReplaced', index)}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayField('partsReplaced')}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              + Add Another Part
            </button>
          </div>
        </div>

        {/* Missing Parts (Conditional for failed services) */}
        {formData.status === 'fail' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Package className="w-4 h-4 inline mr-1 text-orange-600" />
              Missing Parts (Optional)
            </label>
            <div className="space-y-2">
              {formData.missingParts.map((part, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={part}
                    onChange={(e) => updateArrayField('missingParts', index, e.target.value)}
                    placeholder="Enter missing part name/number"
                    className="flex-1 px-3 py-2 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  {formData.missingParts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayField('missingParts', index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayField('missingParts')}
                className="text-sm text-orange-600 hover:text-orange-800 font-medium"
              >
                + Add Missing Part
              </button>
            </div>
          </div>
        )}

        {/* Tools Used */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Wrench className="w-4 h-4 inline mr-1" />
            Tools Used (Optional)
          </label>
          <div className="space-y-2">
            {formData.toolsUsed.map((tool, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={tool}
                  onChange={(e) => updateArrayField('toolsUsed', index, e.target.value)}
                  placeholder="Enter tool name"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {formData.toolsUsed.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayField('toolsUsed', index)}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayField('toolsUsed')}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              + Add Another Tool
            </button>
          </div>
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Any additional notes or observations..."
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Status Impact Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm font-medium text-blue-900 mb-1">Service Status Impact</p>
          <p className="text-sm text-blue-700">
            {formData.status === 'pass' 
              ? '✓ Equipment will be marked as "Good" if no other issues exist.'
              : '⚠ Equipment will be marked as "Faulty" and requires immediate attention.'
            }
          </p>
        </div>

        {errors.submit && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{errors.submit}</p>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Saving...' : service ? 'Update Service' : 'Add Service'}
          </button>
        </div>
      </form>
    </EquipmentModal>
  );
};