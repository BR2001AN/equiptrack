'use client';

import { useState, useEffect } from 'react';
import { Equipment, CalibrationRecord } from '@/types/equipment';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { EquipmentModal } from '@/components/equipment/EquipmentModal';
import { Calendar, User, FileText, Calculator, ShieldCheck, Building, CheckCircle, XCircle } from 'lucide-react';

interface CalibrationFormProps {
  isOpen: boolean;
  onClose: () => void;
  calibration?: CalibrationRecord | null;
  equipment?: Equipment | null;
}

export const CalibrationForm: React.FC<CalibrationFormProps> = ({
  isOpen,
  onClose,
  calibration,
  equipment,
}) => {
  const { addCalibration, updateCalibration, equipment: allEquipment } = useEquipmentInventory();
  
  const [formData, setFormData] = useState({
    equipmentId: '',
    equipmentName: '',
    datePerformed: new Date().toISOString().split('T')[0],
    nextDueDate: '',
    AssignedTo: '',
    certificateNumber: '',
    notes: '',
    calibrationInterval: 12 as 6 | 12 | 24,
    // New fields
    calibrationType: 'external' as 'internal' | 'external',
    technician: '',
    company: '',
    status: 'pass' as 'pass' | 'fail',
    activityDescription: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [autoCalculate, setAutoCalculate] = useState(true);

  useEffect(() => {
    if (calibration) {
      // Edit mode - don't auto-calculate
      setAutoCalculate(false);
      setFormData({
        equipmentId: calibration.equipmentId,
        equipmentName: calibration.equipmentName,
        datePerformed: new Date(calibration.datePerformed).toISOString().split('T')[0],
        nextDueDate: new Date(calibration.nextDueDate).toISOString().split('T')[0],
        AssignedTo: calibration.AssignedTo,
        certificateNumber: calibration.certificateNumber || '',
        notes: calibration.notes || '',
        calibrationInterval: 12,
        // New fields
        calibrationType: calibration.calibrationType || 'external',
        technician: calibration.technician || '',
        company: calibration.company || '',
        status: calibration.status || 'pass',
        activityDescription: calibration.activityDescription || '',
      });
    } else if (equipment) {
      // New calibration for specific equipment
      setAutoCalculate(true);
      const nextDueDate = calculateNextDueDate(new Date(), equipment.calibrationInterval || 12);
      
      setFormData({
        equipmentId: equipment.id,
        equipmentName: equipment.equipmentName,
        datePerformed: new Date().toISOString().split('T')[0],
        nextDueDate: nextDueDate.toISOString().split('T')[0],
        AssignedTo: '',
        certificateNumber: '',
        notes: '',
        calibrationInterval: equipment.calibrationInterval || 12,
        // New fields with defaults
        calibrationType: 'external',
        technician: '',
        company: '',
        status: 'pass',
        activityDescription: '',
      });
    } else {
      // New calibration without pre-selected equipment
      setAutoCalculate(true);
      const nextDueDate = calculateNextDueDate(new Date(), 12);
      
      setFormData({
        equipmentId: '',
        equipmentName: '',
        datePerformed: new Date().toISOString().split('T')[0],
        nextDueDate: nextDueDate.toISOString().split('T')[0],
        AssignedTo: '',
        certificateNumber: '',
        notes: '',
        calibrationInterval: 12,
        // New fields with defaults
        calibrationType: 'external',
        technician: '',
        company: '',
        status: 'pass',
        activityDescription: '',
      });
    }
  }, [calibration, equipment, isOpen]);

  // Calculate next due date based on calibration date and interval
  const calculateNextDueDate = (calibrationDate: Date, interval: number): Date => {
    const nextDueDate = new Date(calibrationDate);
    nextDueDate.setMonth(nextDueDate.getMonth() + interval);
    return nextDueDate;
  };

  // Update next due date when calibration date or interval changes
  useEffect(() => {
    if (autoCalculate && formData.datePerformed && formData.calibrationInterval) {
      const calibrationDate = new Date(formData.datePerformed);
      const nextDueDate = calculateNextDueDate(calibrationDate, formData.calibrationInterval);
      
      setFormData(prev => ({
        ...prev,
        nextDueDate: nextDueDate.toISOString().split('T')[0],
      }));
    }
  }, [formData.datePerformed, formData.calibrationInterval, autoCalculate]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.equipmentId) newErrors.equipmentId = 'Equipment is required';
    if (!formData.datePerformed) newErrors.datePerformed = 'Calibration date is required';
    if (!formData.nextDueDate) newErrors.nextDueDate = 'Next due date is required';
    if (!formData.AssignedTo.trim()) newErrors.AssignedTo = 'Assigned to is required';
    
    // New validation rules
    if (formData.calibrationType === 'internal' && !formData.technician.trim()) {
      newErrors.technician = 'Technician name is required for internal calibrations';
    }
    if (formData.calibrationType === 'external' && !formData.company.trim()) {
      newErrors.company = 'Company name is required for external calibrations';
    }
    if (!formData.activityDescription.trim()) {
      newErrors.activityDescription = 'Calibration activity description is required';
    }

    const calibrationDate = new Date(formData.datePerformed);
    const nextDueDate = new Date(formData.nextDueDate);
    
    if (nextDueDate <= calibrationDate) {
      newErrors.nextDueDate = 'Next due date must be after calibration date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);

    try {
      const calibrationData = {
        equipmentId: formData.equipmentId,
        equipmentName: formData.equipmentName,
        datePerformed: new Date(formData.datePerformed),
        nextDueDate: new Date(formData.nextDueDate),
        AssignedTo: formData.AssignedTo.trim(),
        certificateNumber: formData.certificateNumber.trim(),
        notes: formData.notes.trim(),
        // New fields
        calibrationType: formData.calibrationType,
        technician: formData.technician.trim(),
        company: formData.company.trim(),
        status: formData.status,
        activityDescription: formData.activityDescription.trim(),
      };

      if (calibration) {
        // Update existing calibration
        await updateCalibration(calibration.id, calibrationData);
      } else {
        // Add new calibration
        await addCalibration(calibrationData);
      }

      onClose();
    } catch (error) {
      console.error('Error saving calibration:', error);
      setErrors({ submit: 'Failed to save calibration record' });
    } finally {
      setLoading(false);
    }
  };

  const handleEquipmentChange = (equipmentId: string) => {
    const selectedEquipment = allEquipment.find(eq => eq.id === equipmentId);
    if (selectedEquipment) {
      const calibrationInterval = selectedEquipment.calibrationInterval || 12;
      const nextDueDate = calculateNextDueDate(new Date(formData.datePerformed), calibrationInterval);
      
      setFormData(prev => ({
        ...prev,
        equipmentId: selectedEquipment.id,
        equipmentName: selectedEquipment.equipmentName,
        calibrationInterval: calibrationInterval,
        nextDueDate: nextDueDate.toISOString().split('T')[0],
      }));
      setAutoCalculate(true);
    }
  };

  const handleCalibrationDateChange = (date: string) => {
    setFormData(prev => ({ ...prev, datePerformed: date }));
  };

  const handleCalibrationIntervalChange = (interval: number) => {
    setFormData(prev => ({ ...prev, calibrationInterval: interval as 6 | 12 | 24 }));
    setAutoCalculate(true);
  };

  const handleNextDueDateChange = (date: string) => {
    setFormData(prev => ({ ...prev, nextDueDate: date }));
    setAutoCalculate(false); // User manually set the date, disable auto-calculation
  };

  const recalculateDueDate = () => {
    if (formData.datePerformed) {
      const calibrationDate = new Date(formData.datePerformed);
      const nextDueDate = calculateNextDueDate(calibrationDate, formData.calibrationInterval);
      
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
      title={calibration ? 'Edit Calibration Record' : 'Add Calibration Record'}
      subtitle={calibration ? `Update calibration for ${calibration.equipmentName}` : 'Create a new calibration record'}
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
            disabled={!!equipment || !!calibration}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Select Equipment</option>
            {allEquipment.map(eq => (
              <option key={eq.id} value={eq.id}>
                {eq.equipmentName} ({eq.equipmentId}) - {eq.calibrationInterval} months
              </option>
            ))}
          </select>
          {errors.equipmentId && (
            <p className="mt-1 text-sm text-red-600">{errors.equipmentId}</p>
          )}
        </div>

        {/* Calibration Type and Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Calibration Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building className="w-4 h-4 inline mr-1" />
              Calibration Type *
            </label>
            <select
              value={formData.calibrationType}
              onChange={(e) => setFormData(prev => ({ ...prev, calibrationType: e.target.value as 'internal' | 'external' }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="internal">Internal</option>
              <option value="external">External</option>
            </select>
          </div>

          {/* Calibration Status */}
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

        {/* Technician/Company Fields (Conditional) */}
        {formData.calibrationType === 'internal' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Technician Name *
            </label>
            <input
              type="text"
              value={formData.technician}
              onChange={(e) => setFormData(prev => ({ ...prev, technician: e.target.value }))}
              placeholder="Enter technician name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.technician && (
              <p className="mt-1 text-sm text-red-600">{errors.technician}</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                Performed by
              </label>
              <input
                type="text"
                value={formData.technician}
                onChange={(e) => setFormData(prev => ({ ...prev, technician: e.target.value }))}
                placeholder="Enter performed by name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Calibration Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Calibration Date *
            </label>
            <input
              type="date"
              value={formData.datePerformed}
              onChange={(e) => handleCalibrationDateChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.datePerformed && (
              <p className="mt-1 text-sm text-red-600">{errors.datePerformed}</p>
            )}
          </div>

          {/* Calibration Interval */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calculator className="w-4 h-4 inline mr-1" />
              Calibration Interval *
            </label>
            <select
              value={formData.calibrationInterval}
              onChange={(e) => handleCalibrationIntervalChange(Number(e.target.value))}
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
              ✓ Automatically calculated based on calibration date and interval
            </p>
          )}
        </div>

        {/* Calibration Activity Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Calibration Activity Description *
          </label>
          <textarea
            value={formData.activityDescription}
            onChange={(e) => setFormData(prev => ({ ...prev, activityDescription: e.target.value }))}
            placeholder="Describe the calibration activities performed, tests conducted, standards used, etc."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {errors.activityDescription && (
            <p className="mt-1 text-sm text-red-600">{errors.activityDescription}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Assigned To *
            </label>
            <input
              type="text"
              value={formData.AssignedTo}
              onChange={(e) => setFormData(prev => ({ ...prev, AssignedTo: e.target.value }))}
              placeholder="Enter person assigned to"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.AssignedTo && (
              <p className="mt-1 text-sm text-red-600">{errors.AssignedTo}</p>
            )}
          </div>

          {/* Certificate Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <ShieldCheck className="w-4 h-4 inline mr-1" />
              Certificate Number
            </label>
            <input
              type="text"
              value={formData.certificateNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, certificateNumber: e.target.value }))}
              placeholder="Enter certificate number"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Additional Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Any additional notes, observations, or comments..."
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Submit Error */}
        {errors.submit && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{errors.submit}</p>
          </div>
        )}

        {/* Actions */}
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
            {loading ? 'Saving...' : calibration ? 'Update Calibration' : 'Add Calibration'}
          </button>
        </div>
      </form>
    </EquipmentModal>
  );
};