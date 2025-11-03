import { useState, useEffect } from 'react';
import { Equipment } from '@/types/equipment';
import { validateEquipmentName } from '@/lib/utils';
import { Calendar, Upload, X } from 'lucide-react';
import Image from 'next/image';

interface EquipmentFormProps {
  equipment?: Equipment;
  onSubmit: (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'> & { imageFile?: File; imageUrl?: string }) => void;
  onCancel: () => void;
  loading?: boolean;
}

export const EquipmentForm: React.FC<EquipmentFormProps> = ({
  equipment,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    equipmentName: '',
    model: '',
    serialNumber: '',
    equipmentId: '',
    department: '',
    calibrationInterval: 12 as 6 | 12 | 24,
    serviceInterval: 12 as 6 | 12 | 24,
    lastCalibrationDate: '',
    lastServiceDate: '',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (equipment) {
      setFormData({
        equipmentName: equipment.equipmentName,
        model: equipment.model,
        serialNumber: equipment.serialNumber,
        equipmentId: equipment.equipmentId,
        department: equipment.department,
        calibrationInterval: equipment.calibrationInterval,
        serviceInterval: equipment.serviceInterval,
        lastCalibrationDate: equipment.lastCalibrationDate 
          ? equipment.lastCalibrationDate.toISOString().split('T')[0]
          : '',
        lastServiceDate: equipment.lastServiceDate 
          ? equipment.lastServiceDate.toISOString().split('T')[0]
          : '',
      });
      
      // Set image preview if equipment has an image
      if (equipment.imageUrl) {
        setImagePreview(equipment.imageUrl);
      }
    }
  }, [equipment]);

  const calculateNextDueDate = (lastDate: string, interval: number): Date => {
    const date = new Date(lastDate);
    date.setMonth(date.getMonth() + interval);
    return date;
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDateChange = (field: 'lastCalibrationDate' | 'lastServiceDate', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, image: 'Please select an image file' }));
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, image: 'Image size should be less than 5MB' }));
        return;
      }

      setImageFile(file);
      setErrors(prev => ({ ...prev, image: '' }));

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setErrors(prev => ({ ...prev, image: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate equipment name
    const nameValidation = validateEquipmentName(formData.equipmentName);
    if (!nameValidation.isValid) {
      newErrors.equipmentName = nameValidation.message;
    }

    // Validate model
    if (!formData.model.trim()) {
      newErrors.model = 'Model is required';
    }

    // Validate serial number
    if (!formData.serialNumber.trim()) {
      newErrors.serialNumber = 'Serial number is required';
    }

    // Validate equipment ID
    if (!formData.equipmentId.trim()) {
      newErrors.equipmentId = 'Equipment ID is required';
    }

    // Validate department
    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    }

    // Validate dates (if provided)
    if (formData.lastCalibrationDate) {
      const calibrationDate = new Date(formData.lastCalibrationDate);
      if (calibrationDate > new Date()) {
        newErrors.lastCalibrationDate = 'Last calibration date cannot be in the future';
      }
    }

    if (formData.lastServiceDate) {
      const serviceDate = new Date(formData.lastServiceDate);
      if (serviceDate > new Date()) {
        newErrors.lastServiceDate = 'Last service date cannot be in the future';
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

    // Calculate next due dates
    const nextCalibrationDate = formData.lastCalibrationDate 
      ? calculateNextDueDate(formData.lastCalibrationDate, formData.calibrationInterval)
      : undefined;

    const nextServiceDate = formData.lastServiceDate 
      ? calculateNextDueDate(formData.lastServiceDate, formData.serviceInterval)
      : undefined;

    const submitData = {
      ...formData,
      status: 'good' as const,
      lastCalibrationDate: formData.lastCalibrationDate ? new Date(formData.lastCalibrationDate) : undefined,
      nextCalibrationDate,
      lastServiceDate: formData.lastServiceDate ? new Date(formData.lastServiceDate) : undefined,
      nextServiceDate,
      // Include image file and URL
      imageFile: imageFile || undefined,
      imageUrl: imagePreview || equipment?.imageUrl || undefined,
    };

    onSubmit(submitData);
  };

  const getNextDueDatePreview = (lastDate: string, interval: number): string => {
    if (!lastDate) return 'Not calculated';
    
    const nextDate = calculateNextDueDate(lastDate, interval);
    return nextDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Image Upload Section */}
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Equipment Image
        </label>
        <div className="flex items-center justify-center">
          {imagePreview ? (
            <div className="relative">
              <div className="relative h-32 w-32">
                <Image
                  src={imagePreview}
                  alt="Equipment preview"
                  fill
                  className="object-cover rounded-lg border border-gray-300"
                  sizes="128px"
                />
              </div>
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400">
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-500 text-center">Upload Image</span>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          )}
        </div>
        {errors.image && (
          <p className="mt-1 text-sm text-red-600">{errors.image}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Recommended: Square image, max 5MB
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Equipment Name */}
        <div className="md:col-span-2">
          <label htmlFor="equipmentName" className="block text-sm font-medium text-gray-700">
            Equipment Name *
          </label>
          <input
            type="text"
            id="equipmentName"
            value={formData.equipmentName}
            onChange={(e) => handleChange('equipmentName', e.target.value)}
            className={`mt-1 block w-full rounded-md border ${
              errors.equipmentName ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            placeholder="Enter equipment name"
          />
          {errors.equipmentName && (
            <p className="mt-1 text-sm text-red-600">{errors.equipmentName}</p>
          )}
        </div>

        {/* Model */}
        <div>
          <label htmlFor="model" className="block text-sm font-medium text-gray-700">
            Model *
          </label>
          <input
            type="text"
            id="model"
            value={formData.model}
            onChange={(e) => handleChange('model', e.target.value)}
            className={`mt-1 block w-full rounded-md border ${
              errors.model ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            placeholder="Enter model"
          />
          {errors.model && (
            <p className="mt-1 text-sm text-red-600">{errors.model}</p>
          )}
        </div>

        {/* Serial Number */}
        <div>
          <label htmlFor="serialNumber" className="block text-sm font-medium text-gray-700">
            Serial Number *
          </label>
          <input
            type="text"
            id="serialNumber"
            value={formData.serialNumber}
            onChange={(e) => handleChange('serialNumber', e.target.value)}
            className={`mt-1 block w-full rounded-md border ${
              errors.serialNumber ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            placeholder="Enter serial number"
          />
          {errors.serialNumber && (
            <p className="mt-1 text-sm text-red-600">{errors.serialNumber}</p>
          )}
        </div>

        {/* Equipment ID - Manual input */}
        <div>
          <label htmlFor="equipmentId" className="block text-sm font-medium text-gray-700">
            Equipment ID *
          </label>
          <input
            type="text"
            id="equipmentId"
            value={formData.equipmentId}
            onChange={(e) => handleChange('equipmentId', e.target.value)}
            className={`mt-1 block w-full rounded-md border ${
              errors.equipmentId ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            placeholder="Enter equipment ID"
          />
          {errors.equipmentId && (
            <p className="mt-1 text-sm text-red-600">{errors.equipmentId}</p>
          )}
        </div>

        {/* Department - Free text input */}
        <div>
          <label htmlFor="department" className="block text-sm font-medium text-gray-700">
            Department *
          </label>
          <input
            type="text"
            id="department"
            value={formData.department}
            onChange={(e) => handleChange('department', e.target.value)}
            className={`mt-1 block w-full rounded-md border ${
              errors.department ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            placeholder="Enter department"
            list="department-suggestions"
          />
          <datalist id="department-suggestions">
            <option value="Radiology" />
            <option value="ICU" />
            <option value="Surgery" />
            <option value="Emergency" />
            <option value="Laboratory" />
            <option value="Cardiology" />
            <option value="General" />
            <option value="Pediatrics" />
            <option value="Oncology" />
            <option value="Neurology" />
            <option value="Orthopedics" />
            <option value="Maternity" />
          </datalist>
          {errors.department && (
            <p className="mt-1 text-sm text-red-600">{errors.department}</p>
          )}
        </div>

        {/* Calibration Section */}
        <div className="space-y-3 p-4 border border-gray-200 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Calibration Schedule
          </h4>
          
          <div>
            <label htmlFor="lastCalibrationDate" className="block text-sm font-medium text-gray-700">
              Last Calibration Date
            </label>
            <input
              type="date"
              id="lastCalibrationDate"
              value={formData.lastCalibrationDate}
              onChange={(e) => handleDateChange('lastCalibrationDate', e.target.value)}
              className={`mt-1 block w-full rounded-md border ${
                errors.lastCalibrationDate ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            />
            {errors.lastCalibrationDate && (
              <p className="mt-1 text-sm text-red-600">{errors.lastCalibrationDate}</p>
            )}
          </div>

          <div>
            <label htmlFor="calibrationInterval" className="block text-sm font-medium text-gray-700">
              Calibration Interval
            </label>
            <select
              id="calibrationInterval"
              value={formData.calibrationInterval}
              onChange={(e) => handleChange('calibrationInterval', parseInt(e.target.value))}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value={6}>6 Months</option>
              <option value={12}>12 Months</option>
              <option value={24}>24 Months</option>
            </select>
          </div>

          {formData.lastCalibrationDate && (
            <div className="text-sm text-gray-600 p-2 bg-gray-50 rounded">
              <span className="font-medium">Next Due: </span>
              {getNextDueDatePreview(formData.lastCalibrationDate, formData.calibrationInterval)}
            </div>
          )}
        </div>

        {/* Service Section */}
        <div className="space-y-3 p-4 border border-gray-200 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Service Schedule
          </h4>
          
          <div>
            <label htmlFor="lastServiceDate" className="block text-sm font-medium text-gray-700">
              Last Service Date
            </label>
            <input
              type="date"
              id="lastServiceDate"
              value={formData.lastServiceDate}
              onChange={(e) => handleDateChange('lastServiceDate', e.target.value)}
              className={`mt-1 block w-full rounded-md border ${
                errors.lastServiceDate ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            />
            {errors.lastServiceDate && (
              <p className="mt-1 text-sm text-red-600">{errors.lastServiceDate}</p>
            )}
          </div>

          <div>
            <label htmlFor="serviceInterval" className="block text-sm font-medium text-gray-700">
              Service Interval
            </label>
            <select
              id="serviceInterval"
              value={formData.serviceInterval}
              onChange={(e) => handleChange('serviceInterval', parseInt(e.target.value))}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value={6}>6 Months</option>
              <option value={12}>12 Months</option>
              <option value={24}>24 Months</option>
            </select>
          </div>

          {formData.lastServiceDate && (
            <div className="text-sm text-gray-600 p-2 bg-gray-50 rounded">
              <span className="font-medium">Next Due: </span>
              {getNextDueDatePreview(formData.lastServiceDate, formData.serviceInterval)}
            </div>
          )}
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Saving...' : equipment ? 'Update Equipment' : 'Add Equipment'}
        </button>
      </div>
    </form>
  );
};