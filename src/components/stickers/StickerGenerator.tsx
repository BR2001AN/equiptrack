import { useState } from 'react';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { CheckCircle, AlertTriangle, Clock, Wrench } from 'lucide-react';

interface StickerGeneratorProps {
  onClose: () => void;
}

export const StickerGenerator: React.FC<StickerGeneratorProps> = ({ onClose }) => {
  const { equipment } = useEquipmentInventory();
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);

  const handleEquipmentSelect = (equipmentId: string) => {
    setSelectedEquipment(prev =>
      prev.includes(equipmentId)
        ? prev.filter(id => id !== equipmentId)
        : [...prev, equipmentId]
    );
  };

  const handleSelectAll = (type: string) => {
    const equipmentOfType = equipment.filter(eq => eq.status === type).map(eq => eq.id);
    setSelectedEquipment(prev => {
      const newSelection = [...prev];
      equipmentOfType.forEach(id => {
        if (!newSelection.includes(id)) {
          newSelection.push(id);
        }
      });
      return newSelection;
    });
  };

  const handleSelectNone = () => {
    setSelectedEquipment([]);
  };

  const handleSelectAllVisible = () => {
    setSelectedEquipment(equipment.map(eq => eq.id));
  };

  const equipmentByStatus = {
    due_calibration: equipment.filter(eq => eq.status === 'due_calibration'),
    due_service: equipment.filter(eq => eq.status === 'due_service'),
    good: equipment.filter(eq => eq.status === 'good'),
    faulty: equipment.filter(eq => eq.status === 'faulty'),
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'due_calibration': return <Clock className="w-4 h-4 text-orange-500" />;
      case 'due_service': return <Wrench className="w-4 h-4 text-yellow-500" />;
      case 'good': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'faulty': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <CheckCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'due_calibration': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'due_service': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'good': return 'bg-green-50 text-green-700 border-green-200';
      case 'faulty': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Equipment Selection */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Select Equipment
            </h3>
            <p className="text-sm text-gray-600">
              Choose equipment items to generate stickers for
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSelectNone}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Select None
            </button>
            <button
              onClick={handleSelectAllVisible}
              className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
            >
              Select All
            </button>
          </div>
        </div>

        {/* Equipment by Status */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {Object.entries(equipmentByStatus).map(([status, eqList]) => (
            <div key={status} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${getStatusColor(status)}`}>
                    {getStatusIcon(status)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 capitalize">
                      {status.replace('_', ' ')}
                    </h4>
                    <p className="text-sm text-gray-500">{eqList.length} equipment</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSelectAll(status)}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg transition-colors"
                >
                  Select All
                </button>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {eqList.map((eq) => (
                  <label 
                    key={eq.id} 
                    className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedEquipment.includes(eq.id)
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedEquipment.includes(eq.id)}
                      onChange={() => handleEquipmentSelect(eq.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 text-sm truncate">
                        {eq.equipmentName}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        ID: {eq.equipmentId} • {eq.department}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Card */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-green-900 text-lg">
              Ready to Generate Stickers
            </h3>
            <div className="text-sm text-green-700">
              <span>✅ {selectedEquipment.length} equipment selected</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              disabled={selectedEquipment.length === 0}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold shadow-lg hover:shadow-xl"
            >
              Generate Stickers
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};