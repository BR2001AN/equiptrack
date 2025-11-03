import { useState, useEffect } from 'react';
import { Equipment } from '@/types/equipment';
import { EquipmentCard } from './EquipmentCard';
import { EquipmentModal } from './EquipmentModal';
import { EquipmentPreview } from './EquipmentPreview';
import { EquipmentForm } from './EquipmentForm';
import { Plus, Search, Package } from 'lucide-react';

interface EquipmentListProps {
  equipment: Equipment[];
  onAddEquipment: (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateEquipment: (id: string, data: Partial<Equipment>) => Promise<void>;
  onDeleteEquipment: (id: string) => Promise<void>;
  loading?: boolean;
  showAddForm?: boolean;
  onAddFormClose?: () => void;
  showContent?: boolean;
  showHeader?: boolean;
}

export const EquipmentList: React.FC<EquipmentListProps> = ({
  equipment,
  onAddEquipment,
  onUpdateEquipment,
  onDeleteEquipment,
  loading = false,
  showAddForm = false,
  onAddFormClose,
  showContent = true,
  showHeader = false, // Default to false to avoid duplication
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | undefined>();

  // Effect to handle opening the add form from parent
  useEffect(() => {
    if (showAddForm && !isModalOpen) {
      setEditingEquipment(undefined);
      setIsModalOpen(true);
    }
  }, [showAddForm, isModalOpen]);

  const filteredEquipment = equipment.filter(eq =>
    eq.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.equipmentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewEquipment = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setIsPreviewOpen(true);
  };

  const handleEditEquipment = (equipment: Equipment) => {
    setEditingEquipment(equipment);
    setIsPreviewOpen(false);
    setIsModalOpen(true);
  };

  const handleReportEquipment = (equipment: Equipment) => {
    console.log('Report equipment:', equipment);
  };

  const handleDeleteEquipment = async (equipment: Equipment) => {
    try {
      await onDeleteEquipment(equipment.id);
    } catch (error) {
      console.error('Failed to delete equipment:', error);
    }
  };

  const handleAddEquipment = () => {
    setEditingEquipment(undefined);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingEquipment) {
      await onUpdateEquipment(editingEquipment.id, data);
    } else {
      await onAddEquipment(data);
    }
    setIsModalOpen(false);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEquipment(undefined);
    if (onAddFormClose) {
      onAddFormClose();
    }
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
    setSelectedEquipment(null);
  };

  // Don't show main content if showContent is false (for empty state)
  if (!showContent) {
    return (
      <>
        {/* Form Modal - Always render for modal access */}
        <EquipmentModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingEquipment ? 'Edit Equipment' : 'Add New Equipment'}
          subtitle={editingEquipment ? 'Update equipment details' : 'Add new equipment to inventory'}
          size="lg"
        >
          <EquipmentForm
            equipment={editingEquipment}
            onSubmit={handleModalSubmit}
            onCancel={handleCloseModal}
            loading={loading}
          />
        </EquipmentModal>

        {/* Preview Modal */}
        {selectedEquipment && (
          <EquipmentPreview
            equipment={selectedEquipment}
            isOpen={isPreviewOpen}
            onClose={handleClosePreview}
            onEdit={handleEditEquipment}
          />
        )}
      </>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Optional Header - Only show if explicitly requested */}
      {showHeader && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-gray-900">Equipment</h2>
            <p className="text-gray-600 text-xs">
              {equipment.length} items • {new Set(equipment.map(e => e.department)).size} departments
            </p>
          </div>
          <button
            onClick={handleAddEquipment}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium text-sm"
          >
            <Plus className="w-3 h-3" />
            Add Equipment
          </button>
        </div>
      )}

      {/* Equipment Grid */}
      {filteredEquipment.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            {searchTerm ? (
              <Search className="w-8 h-8 text-gray-400" />
            ) : (
              <Package className="w-8 h-8 text-gray-400" />
            )}
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm ? 'No equipment found' : 'No equipment yet'}
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto text-sm">
            {searchTerm 
              ? `No equipment matches "${searchTerm}". Try adjusting your search terms.`
              : 'Get started by adding your first piece of medical equipment to the inventory.'
            }
          </p>
          {!searchTerm && (
            <button
              onClick={handleAddEquipment}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Your First Equipment
            </button>
          )}
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-blue-600 hover:text-blue-800 underline transition-colors font-medium text-sm"
            >
              View all equipment
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEquipment.map(equipment => (
            <EquipmentCard
              key={equipment.id}
              equipment={equipment}
              onView={handleViewEquipment}
              onEdit={handleEditEquipment}
              onReport={handleReportEquipment}
              onDelete={handleDeleteEquipment}
            />
          ))}
        </div>
      )}

      {/* Form Modal */}
      <EquipmentModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingEquipment ? 'Edit Equipment' : 'Add New Equipment'}
        subtitle={editingEquipment ? 'Update equipment details' : 'Add new equipment to inventory'}
        size="lg"
      >
        <EquipmentForm
          equipment={editingEquipment}
          onSubmit={handleModalSubmit}
          onCancel={handleCloseModal}
          loading={loading}
        />
      </EquipmentModal>

      {/* Preview Modal */}
      {selectedEquipment && (
        <EquipmentPreview
          equipment={selectedEquipment}
          isOpen={isPreviewOpen}
          onClose={handleClosePreview}
          onEdit={handleEditEquipment}
        />
      )}
    </div>
  );
};