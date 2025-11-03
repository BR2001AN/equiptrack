'use client';

import { useState } from 'react';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { StickerPreview } from '@/components/stickers/StickerPreview';
import { Printer } from 'lucide-react';

type StickerType = 'due_calibration' | 'due_service' | 'good' | 'faulty' | 'all';

export default function StickersPage() {
  const { equipment } = useEquipmentInventory();
  const [selectedStickerType] = useState<StickerType>('all');
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const filteredEquipment = equipment.filter(eq => {
    if (selectedStickerType === 'all') return true;
    return eq.status === selectedStickerType;
  });

  const handleSelectAll = () => {
    if (selectedEquipment.length === filteredEquipment.length) {
      setSelectedEquipment([]);
    } else {
      setSelectedEquipment(filteredEquipment.map(eq => eq.id));
    }
  };

  const handleEquipmentSelect = (equipmentId: string) => {
    setSelectedEquipment(prev =>
      prev.includes(equipmentId)
        ? prev.filter(id => id !== equipmentId)
        : [...prev, equipmentId]
    );
  };

  const handleGenerateStickers = () => {
    if (selectedEquipment.length === 0) {
      alert('Please select at least one equipment to generate stickers.');
      return;
    }
    setIsPreviewOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
  
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-gray-900">Stickers & Labels</h1>
        <p className="text-gray-600">
          Generate printable equipment identification stickers
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Select Equipment for Stickers
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {filteredEquipment.length} equipment items found • {selectedEquipment.length} selected
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSelectAll}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {selectedEquipment.length === filteredEquipment.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {filteredEquipment.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Printer className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No equipment found</h3>
              <p className="text-gray-600">
                No equipment matches the selected criteria.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
              {filteredEquipment.map((eq) => (
                <div
                  key={eq.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedEquipment.includes(eq.id)
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleEquipmentSelect(eq.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedEquipment.includes(eq.id)}
                          onChange={() => handleEquipmentSelect(eq.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <h3 className="font-medium text-gray-900">{eq.equipmentName}</h3>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>ID: {eq.equipmentId}</p>
                        <p>Model: {eq.model}</p>
                        <p>Dept: {eq.department}</p>
                        {eq.nextCalibrationDate && (
                          <p className="text-orange-600">
                            Calibration: {new Date(eq.nextCalibrationDate).toLocaleDateString()}
                          </p>
                        )}
                        {eq.nextServiceDate && (
                          <p className="text-yellow-600">
                            Service: {new Date(eq.nextServiceDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        
        {filteredEquipment.length > 0 && (
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
              <div className="text-sm text-gray-600">
                {selectedEquipment.length} equipment selected for sticker generation
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedEquipment([])}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Clear Selection
                </button>
                <button
                  onClick={handleGenerateStickers}
                  disabled={selectedEquipment.length === 0}
                  className="inline-flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  Generate Stickers ({selectedEquipment.length})
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {isPreviewOpen && (
        <StickerPreview
          equipmentIds={selectedEquipment}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  );
}