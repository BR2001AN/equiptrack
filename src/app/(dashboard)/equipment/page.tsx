'use client';

import { useState, useEffect } from 'react';
import { EquipmentList } from '@/components/equipment/EquipmentList';
import { Equipment } from '@/types/equipment';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { AlertCircle, CheckCircle2, Package, Search, Plus, X } from 'lucide-react';

export default function EquipmentPage() {
  const {
    equipment,
    equipmentLoading,
    equipmentError,
    addEquipment,
    updateEquipment,
    deleteEquipment,
    getEquipmentSummary,
  } = useEquipmentInventory();

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, errorMessage]);

  const handleAddEquipment = async (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    try {
      await addEquipment(data);
      setSuccessMessage('Equipment added successfully!');
      setShowAddForm(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to add equipment');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEquipment = async (id: string, data: Partial<Equipment>) => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    try {
      await updateEquipment(id, data);
      setSuccessMessage('Equipment updated successfully!');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to update equipment');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEquipment = async (id: string) => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    try {
      await deleteEquipment(id);
      setSuccessMessage('Equipment deleted successfully!');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to delete equipment');
    } finally {
      setLoading(false);
    }
  };

  const triggerAddEquipment = () => {
    setShowAddForm(true);
  };

  const handleAddFormClose = () => {
    setShowAddForm(false);
  };

  const summary = getEquipmentSummary();

  const filteredEquipment = equipment.filter(eq =>
    eq.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.equipmentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (equipmentLoading && equipment.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-96"></div>
              </div>
              <div className="h-10 bg-gray-200 rounded w-32"></div>
            </div>
            
            <div className="h-12 bg-gray-200 rounded"></div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-2">
                  <h1 className="text-xl font-bold text-gray-900 truncate">Equipment Inventory</h1>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="font-semibold">{summary.total} items</span>
                    <span>•</span>
                    <span>{new Set(equipment.map(e => e.department)).size} departments</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  {summary.good > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-50 text-green-700 border border-green-200">
                      <CheckCircle2 className="w-3 h-3" />
                      {summary.good} operational
                    </span>
                  )}
                  {summary.faulty > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-50 text-red-700 border border-red-200">
                      <AlertCircle className="w-3 h-3" />
                      {summary.faulty} attention needed
                    </span>
                  )}
                  {(summary.dueCalibration + summary.dueService) > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-amber-50 text-amber-700 border border-amber-200">
                      <AlertCircle className="w-3 h-3" />
                      {summary.dueCalibration + summary.dueService} due maintenance
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right Section: Search and Add Button */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              {/* Compact Search Bar */}
              <div className="relative flex-1 lg:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search equipment..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-9 pr-8 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-2 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                onClick={triggerAddEquipment}
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium text-sm whitespace-nowrap flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add Equipment
              </button>
            </div>
          </div>

          {searchTerm && (
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Found {filteredEquipment.length} of {equipment.length} equipment items
              </p>
              <button
                onClick={() => setSearchTerm('')}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Clear search
              </button>
            </div>
          )}
        </div>

        {(successMessage || errorMessage || equipmentError) && (
          <div className="space-y-2">
            {successMessage && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <p className="text-green-800 text-sm font-medium">{successMessage}</p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <p className="text-red-800 text-sm font-medium">{errorMessage}</p>
                </div>
              </div>
            )}

            {equipmentError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <p className="text-red-800 text-sm font-medium">{equipmentError}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Equipment List - More compact */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <EquipmentList
            equipment={searchTerm ? filteredEquipment : equipment}
            onAddEquipment={handleAddEquipment}
            onUpdateEquipment={handleUpdateEquipment}
            onDeleteEquipment={handleDeleteEquipment}
            loading={loading}
            showAddForm={showAddForm}
            onAddFormClose={handleAddFormClose}
            showContent={equipment.length > 0 || searchTerm.length > 0}
            showHeader={false}
          />
        </div>

        {/* Empty State - More compact */}
        {equipment.length === 0 && !searchTerm && !equipmentLoading && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No equipment yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Get started by adding your first piece of equipment to the inventory.
            </p>
            <button
              onClick={triggerAddEquipment}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Your First Equipment
            </button>
          </div>
        )}
      </div>
    </div>
  );
}