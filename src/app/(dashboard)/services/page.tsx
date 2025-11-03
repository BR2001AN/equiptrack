'use client';

import { useState } from 'react';
import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { ServiceTable } from '@/components/services/ServiceTable';
import { ServiceForm } from '@/components/services/ServiceForm';
import { ServiceDetails } from '@/components/services/ServiceDetails';
import { Plus, Wrench, Calendar, AlertTriangle, CheckCircle, Trash2, Search } from 'lucide-react';
import { ServiceRecord } from '@/types/equipment';

export default function ServicesPage() {
  const { services, getServicesSummary, deleteService } = useEquipmentInventory();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceRecord | null>(null);
  const [viewService, setViewService] = useState<ServiceRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'preventive' | 'corrective' | 'overdue'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const summary = getServicesSummary();

  const filteredServices = services.filter(service => {
    // First filter by active tab
    let matchesTab = true;
    switch (activeTab) {
      case 'preventive':
        matchesTab = service.serviceType === 'preventive';
        break;
      case 'corrective':
        matchesTab = service.serviceType === 'corrective';
        break;
      case 'overdue':
        const today = new Date();
        matchesTab = new Date(service.nextDueDate) < today;
        break;
      default:
        matchesTab = true;
    }

    // Then filter by search term if provided
    const matchesSearch = searchTerm === '' || 
      service.equipmentName.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const handleEdit = (service: ServiceRecord) => {
    setSelectedService(service);
    setIsFormOpen(true);
  };

  const handleDelete = async (service: ServiceRecord) => {
    if (confirm(`Are you sure you want to delete the service record for "${service.equipmentName}"?`)) {
      await deleteService(service.id);
    }
  };

  const handleDeleteAll = async () => {
    if (filteredServices.length === 0) {
      alert('No services to delete.');
      return;
    }

    const serviceTypeText = activeTab === 'all' ? 'all services' : 
                           activeTab === 'preventive' ? 'all preventive services' :
                           activeTab === 'corrective' ? 'all corrective services' : 'all overdue services';

    if (confirm(`Are you sure you want to delete ${serviceTypeText}? This action cannot be undone and will delete ${filteredServices.length} service records.`)) {
      try {
        
        for (const service of filteredServices) {
          await deleteService(service.id);
        }
        alert(`Successfully deleted ${filteredServices.length} service records.`);
      } catch (error) {
        console.error('Error deleting services:', error);
        alert('Error deleting services. Please try again.');
      }
    }
  };

  const handleView = (service: ServiceRecord) => {
    setViewService(service);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedService(null);
  };

  const handleCloseDetails = () => {
    setViewService(null);
  };

  const tabs = [
    { id: 'all' as const, name: 'All Services', count: services.length, icon: Wrench },
    { id: 'preventive' as const, name: 'Preventive', count: summary.preventive, icon: CheckCircle },
    { id: 'corrective' as const, name: 'Corrective', count: summary.corrective, icon: AlertTriangle },
    { id: 'overdue' as const, name: 'Overdue', count: summary.overdue, icon: Calendar },
  ];

  return (
    <div className="p-6 space-y-6">
  
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900">Service Management</h1>
          <p className="text-gray-600">
            Track and manage equipment maintenance services
          </p>
        </div>
        <div className="flex gap-2">
          {filteredServices.length > 0 && (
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
            Add Service
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search services by equipment name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-sm text-gray-600 hover:text-gray-800 underline transition-colors"
            >
              Clear search
            </button>
          )}
        </div>
      </div>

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

        <div className="p-6">
          {filteredServices.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                {searchTerm ? (
                  <Search className="w-8 h-8 text-gray-400" />
                ) : (
                  <Wrench className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'No services found' : 'No services yet'}
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
                {searchTerm 
                  ? `No services match "${searchTerm}". Try adjusting your search terms.`
                  : activeTab === 'all' 
                    ? 'Get started by adding your first service record.'
                    : activeTab === 'preventive'
                      ? 'No preventive maintenance services found.'
                      : activeTab === 'corrective'
                        ? 'No corrective maintenance services found.'
                        : 'No overdue services found.'
                }
              </p>
              {!searchTerm && activeTab === 'all' && (
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Your First Service
                </button>
              )}
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-blue-600 hover:text-blue-800 underline transition-colors font-medium text-sm"
                >
                  View all services
                </button>
              )}
            </div>
          ) : (
            <ServiceTable
              services={filteredServices}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onView={handleView}
            />
          )}
        </div>
      </div>

      <ServiceForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        service={selectedService}
      />

      {viewService && (
        <ServiceDetails
          service={viewService}
          isOpen={!!viewService}
          onClose={handleCloseDetails}
          onEdit={() => {
            setSelectedService(viewService);
            setViewService(null);
            setIsFormOpen(true);
          }}
        />
      )}
    </div>
  );
}