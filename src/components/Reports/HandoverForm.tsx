import { useState } from 'react';
import { HandoverRecord } from '@/types/equipment';
import { User, Calendar, FileText, Star } from 'lucide-react';

interface HandoverFormProps {
  reportId: string;
  equipmentName: string;
  onSubmit: (handover: Omit<HandoverRecord, 'id'>) => void;
  onCancel: () => void;
  loading?: boolean;
}

export const HandoverForm: React.FC<HandoverFormProps> = ({
  equipmentName,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    handoverDate: new Date().toISOString().split('T')[0],
    handedOverBy: '',
    receivedBy: '',
    userSignature: '',
    testingResults: '',
    userComments: '',
    satisfaction: 'good' as HandoverRecord['satisfaction'],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.handedOverBy.trim()) {
      newErrors.handedOverBy = 'Handed over by is required';
    }

    if (!formData.receivedBy.trim()) {
      newErrors.receivedBy = 'Received by is required';
    }

    if (!formData.userSignature.trim()) {
      newErrors.userSignature = 'User signature/acknowledgment is required';
    }

    if (!formData.testingResults.trim()) {
      newErrors.testingResults = 'Testing results are required';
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
      handoverDate: new Date(formData.handoverDate),
      handedOverBy: formData.handedOverBy,
      receivedBy: formData.receivedBy,
      userSignature: formData.userSignature,
      testingResults: formData.testingResults,
      userComments: formData.userComments || undefined,
      satisfaction: formData.satisfaction,
    };

    onSubmit(submitData);
  };

  const satisfactionOptions = [
    { value: 'poor', label: 'Poor', color: 'text-red-500' },
    { value: 'fair', label: 'Fair', color: 'text-orange-500' },
    { value: 'good', label: 'Good', color: 'text-yellow-500' },
    { value: 'excellent', label: 'Excellent', color: 'text-green-500' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-green-900 mb-2">Equipment Handover</h3>
        <p className="text-green-700 text-sm">Equipment: {equipmentName}</p>
        <p className="text-green-700 text-sm mt-1">Complete the maintenance process by formally handing over the equipment to the user</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Handover Date */}
        <div>
          <label htmlFor="handoverDate" className="block text-sm font-medium text-gray-700">
            Handover Date *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              id="handoverDate"
              value={formData.handoverDate}
              onChange={(e) => handleChange('handoverDate', e.target.value)}
              className="pl-10 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Satisfaction */}
        <div>
          <label htmlFor="satisfaction" className="block text-sm font-medium text-gray-700">
            User Satisfaction *
          </label>
          <select
            id="satisfaction"
            value={formData.satisfaction}
            onChange={(e) => handleChange('satisfaction', e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {satisfactionOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="mt-2 flex items-center gap-1">
            {satisfactionOptions.map(option => (
              <Star
                key={option.value}
                className={`w-4 h-4 ${
                  satisfactionOptions.findIndex(o => o.value === formData.satisfaction) >= 
                  satisfactionOptions.findIndex(o => o.value === option.value)
                    ? option.color
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Handed Over By */}
        <div>
          <label htmlFor="handedOverBy" className="block text-sm font-medium text-gray-700">
            Handed Over By *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              id="handedOverBy"
              value={formData.handedOverBy}
              onChange={(e) => handleChange('handedOverBy', e.target.value)}
              className={`pl-10 block w-full rounded-lg border ${
                errors.handedOverBy ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Technician or staff name"
            />
          </div>
          {errors.handedOverBy && (
            <p className="mt-1 text-sm text-red-600">{errors.handedOverBy}</p>
          )}
        </div>

        {/* Received By */}
        <div>
          <label htmlFor="receivedBy" className="block text-sm font-medium text-gray-700">
            Received By *
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              id="receivedBy"
              value={formData.receivedBy}
              onChange={(e) => handleChange('receivedBy', e.target.value)}
              className={`pl-10 block w-full rounded-lg border ${
                errors.receivedBy ? 'border-red-300' : 'border-gray-300'
              } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="User or department representative"
            />
          </div>
          {errors.receivedBy && (
            <p className="mt-1 text-sm text-red-600">{errors.receivedBy}</p>
          )}
        </div>
      </div>

      {/* User Signature */}
      <div>
        <label htmlFor="userSignature" className="block text-sm font-medium text-gray-700">
          User Acknowledgment *
        </label>
        <div className="mt-1 relative">
          <div className="absolute top-3 left-3">
            <FileText className="h-4 w-4 text-gray-400" />
          </div>
          <textarea
            id="userSignature"
            rows={2}
            value={formData.userSignature}
            onChange={(e) => handleChange('userSignature', e.target.value)}
            className={`pl-10 block w-full rounded-lg border ${
              errors.userSignature ? 'border-red-300' : 'border-gray-300'
            } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="User signature, name, or formal acknowledgment of receipt..."
          />
        </div>
        {errors.userSignature && (
          <p className="mt-1 text-sm text-red-600">{errors.userSignature}</p>
        )}
      </div>

      {/* Testing Results */}
      <div>
        <label htmlFor="testingResults" className="block text-sm font-medium text-gray-700">
          Testing & Verification Results *
        </label>
        <textarea
          id="testingResults"
          rows={4}
          value={formData.testingResults}
          onChange={(e) => handleChange('testingResults', e.target.value)}
          className={`mt-1 block w-full rounded-lg border ${
            errors.testingResults ? 'border-red-300' : 'border-gray-300'
          } px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500`}
          placeholder="Describe the testing performed, results obtained, and verification that the equipment is functioning properly..."
        />
        {errors.testingResults && (
          <p className="mt-1 text-sm text-red-600">{errors.testingResults}</p>
        )}
      </div>

      {/* User Comments */}
      <div>
        <label htmlFor="userComments" className="block text-sm font-medium text-gray-700">
          User Comments & Feedback
        </label>
        <textarea
          id="userComments"
          rows={3}
          value={formData.userComments}
          onChange={(e) => handleChange('userComments', e.target.value)}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Any additional comments, feedback, or observations from the user..."
        />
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
          className="px-6 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
          disabled={loading}
        >
          {loading ? 'Completing...' : 'Complete Handover'}
        </button>
      </div>
    </form>
  );
};