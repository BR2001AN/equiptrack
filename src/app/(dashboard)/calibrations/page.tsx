'use client';

import { useState } from 'react';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { CalibrationTable } from '@/components/calibration/CalibrationTable';
import { CalibrationForm } from '@/components/calibration/CalibrationForm';
import { CalibrationDetails } from '@/components/calibration/CalibrationDetails';
import { Plus, Calendar, AlertTriangle, CheckCircle, Trash2, Search } from 'lucide-react';
import { CalibrationRecord } from '@/types/equipment';

export default function CalibrationsPage() {
  const { calibrations, deleteCalibration } = useEquipmentInventory();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCalibration, setSelectedCalibration] = useState<CalibrationRecord | null>(null);
  const [viewCalibration, setViewCalibration] = useState<CalibrationRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'overdue' | 'dueSoon' | 'upToDate'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCalibrations = calibrations.filter(calibration => {
    const today = new Date();
    const dueDate = new Date(calibration.nextDueDate);
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    // Filter by tab
    let tabFilter = true;
    switch (activeTab) {
      case 'overdue':
        tabFilter = daysDiff <= 0;
        break;
      case 'dueSoon':
        tabFilter = daysDiff > 0 && daysDiff <= 30;
        break;
      case 'upToDate':
        tabFilter = daysDiff > 30;
        break;
      default:
        tabFilter = true;
    }

    // Filter by search term
    const searchFilter = searchTerm === '' || 
      calibration.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      calibration.AssignedTo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (calibration.certificateNumber && calibration.certificateNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (calibration.notes && calibration.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (calibration.technician && calibration.technician.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (calibration.company && calibration.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (calibration.activityDescription && calibration.activityDescription.toLowerCase().includes(searchTerm.toLowerCase()));

    return tabFilter && searchFilter;
  });

  const getTabCounts = () => {
    const today = new Date();
    
    const overdue = calibrations.filter(c => new Date(c.nextDueDate) < today).length;
    const dueSoon = calibrations.filter(c => {
      const dueDate = new Date(c.nextDueDate);
      const timeDiff = dueDate.getTime() - today.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      return daysDiff > 0 && daysDiff <= 30;
    }).length;
    const upToDate = calibrations.filter(c => {
      const dueDate = new Date(c.nextDueDate);
      const timeDiff = dueDate.getTime() - today.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      return daysDiff > 30;
    }).length;

    return { overdue, dueSoon, upToDate };
  };

  const tabCounts = getTabCounts();

  const handleEdit = (calibration: CalibrationRecord) => {
    setSelectedCalibration(calibration);
    setIsFormOpen(true);
  };

  const handleDelete = async (calibration: CalibrationRecord) => {
    if (confirm(`Are you sure you want to delete the calibration record for "${calibration.equipmentName}"?`)) {
      await deleteCalibration(calibration.id);
    }
  };

  const handleDeleteAll = async () => {
    if (filteredCalibrations.length === 0) {
      alert('No calibrations to delete.');
      return;
    }

    const tabText = activeTab === 'all' ? 'all calibrations' : 
                   activeTab === 'overdue' ? 'all overdue calibrations' :
                   activeTab === 'dueSoon' ? 'all due soon calibrations' : 'all up-to-date calibrations';

    if (confirm(`Are you sure you want to delete ${tabText}? This action cannot be undone and will delete ${filteredCalibrations.length} calibration records.`)) {
      try {
        // Delete all filtered calibrations
        for (const calibration of filteredCalibrations) {
          await deleteCalibration(calibration.id);
        }
        alert(`Successfully deleted ${filteredCalibrations.length} calibration records.`);
      } catch (error) {
        console.error('Error deleting calibrations:', error);
        alert('Error deleting calibrations. Please try again.');
      }
    }
  };

  const handleView = (calibration: CalibrationRecord) => {
    setViewCalibration(calibration);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedCalibration(null);
  };

  const handleCloseDetails = () => {
    setViewCalibration(null);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  const tabs = [
    { id: 'all' as const, name: 'All Calibrations', count: calibrations.length, icon: Calendar },
    { id: 'overdue' as const, name: 'Overdue', count: tabCounts.overdue, icon: AlertTriangle },
    { id: 'dueSoon' as const, name: 'Due Soon', count: tabCounts.dueSoon, icon: Calendar },
    { id: 'upToDate' as const, name: 'Up to Date', count: tabCounts.upToDate, icon: CheckCircle },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900">Calibration Management</h1>
          <p className="text-gray-600">
            Track and manage equipment calibration records
          </p>
        </div>
        <div className="flex gap-2">
          {filteredCalibrations.length > 0 && (
            <button
              onClick={handleDeleteAll}
              className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg hover:bg-red-700 transition-colors shadow-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete All
            </button>
          )}
          <button
            onClick={() => setIsFormOpen(true)}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Calibration
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by equipment, assigned to, certificate, notes..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.name}
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  activeTab === tab.id
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Calibration Table */}
        <div className="p-6">
          <CalibrationTable
            calibrations={filteredCalibrations}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onView={handleView}
          />
        </div>
      </div>

      {/* Calibration Form Modal */}
      <CalibrationForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        calibration={selectedCalibration}
      />

      {/* Calibration Details Modal */}
      {viewCalibration && (
        <CalibrationDetails
          calibration={viewCalibration}
          isOpen={!!viewCalibration}
          onClose={handleCloseDetails}
          onEdit={() => {
            setSelectedCalibration(viewCalibration);
            setViewCalibration(null);
            setIsFormOpen(true);
          }}
        />
      )}
    </div>
  );
}