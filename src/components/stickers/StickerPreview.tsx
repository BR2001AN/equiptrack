import { useEquipmentInventory } from '@/hooks/useEquipmentInventory';
import { EquipmentModal } from '@/components/equipment/EquipmentModal';
import { Printer, X, Calendar, Wrench, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { Equipment } from '@/types/equipment';
import { useRef, useState, useEffect } from 'react';

interface StickerPreviewProps {
  equipmentIds: string[];
  isOpen: boolean;
  onClose: () => void;
}

export const StickerPreview: React.FC<StickerPreviewProps> = ({
  equipmentIds,
  isOpen,
  onClose,
}) => {
  const { getEquipmentById } = useEquipmentInventory();
  const printRef = useRef<HTMLDivElement>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>([]);
  const [copies, setCopies] = useState(1);

  // Load equipment data
  useEffect(() => {
    const loadEquipment = async () => {
      const equipmentData: Equipment[] = [];
      for (const id of equipmentIds) {
        const eq = await getEquipmentById(id);
        if (eq) {
          equipmentData.push(eq);
        }
      }
      setSelectedEquipment(equipmentData);
    };

    if (isOpen && equipmentIds.length > 0) {
      loadEquipment();
    }
  }, [equipmentIds, isOpen, getEquipmentById]);

  // Create copies for printing
  const equipmentForPrinting = Array(copies).fill(selectedEquipment).flat();

  // Group into pages of 12 stickers
  const pages = [];
  for (let i = 0; i < equipmentForPrinting.length; i += 12) {
    pages.push(equipmentForPrinting.slice(i, i + 12));
  }

  const handlePrint = () => {
    const printContent = printRef.current?.innerHTML;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Equipment Stickers - ${new Date().toLocaleDateString()}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            
            * { 
              margin: 0; 
              padding: 0; 
              box-sizing: border-box;
            }
            
            body { 
              font-family: 'Inter', Arial, sans-serif;
              background: #f8fafc;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            
            .print-container {
              width: 21cm;
              height: 29.7cm;
              margin: 0 auto;
              background: white;
              position: relative;
            }
            
            .sticker-page {
              width: 21cm;
              height: 29.7cm;
              page-break-after: always;
              padding: 1.2cm;
              display: flex;
              flex-direction: column;
            }
            
            .page-header {
              text-align: center;
              margin-bottom: 0.8cm;
              padding-bottom: 0.4cm;
              border-bottom: 1px solid #e2e8f0;
            }
            
            .page-title {
              font-size: 16px;
              font-weight: 700;
              color: #1e293b;
              margin-bottom: 0.2cm;
            }
            
            .page-subtitle {
              font-size: 11px;
              color: #64748b;
            }
            
            .sticker-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              grid-template-rows: repeat(4, 1fr);
              gap: 0.5cm;
              flex: 1;
            }
            
            .sticker {
              border: 1px solid #d1d5db;
              border-radius: 6px;
              padding: 0.3cm;
              background: white;
              break-inside: avoid;
              page-break-inside: avoid;
              display: flex;
              flex-direction: column;
              box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
            }
            
            .sticker-header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 0.2cm;
            }
            
            .equipment-name {
              font-size: 10px;
              font-weight: 700;
              color: #1e293b;
              line-height: 1.2;
              flex: 1;
              margin-right: 0.2cm;
            }
            
            .equipment-id {
              font-size: 8px;
              color: #64748b;
              font-weight: 500;
              margin-top: 0.1cm;
            }
            
            .status-badge {
              display: flex;
              align-items: center;
              gap: 2px;
              padding: 2px 4px;
              border-radius: 3px;
              font-size: 7px;
              font-weight: 600;
              white-space: nowrap;
            }
            
            .sticker-details {
              flex: 1;
              margin-bottom: 0.2cm;
            }
            
            .detail-row {
              display: flex;
              justify-content: space-between;
              font-size: 8px;
              margin-bottom: 0.08cm;
            }
            
            .detail-label {
              color: #64748b;
              font-weight: 500;
              min-width: 1.2cm;
            }
            
            .detail-value {
              color: #1e293b;
              font-weight: 600;
              text-align: right;
              flex: 1;
            }
            
            .date-info {
              display: flex;
              flex-direction: column;
              gap: 0.1cm;
              margin-top: 0.2cm;
            }
            
            .date-row {
              display: flex;
              justify-content: space-between;
              font-size: 7px;
              padding: 0.08cm 0.1cm;
              border-radius: 2px;
            }
            
            .last-date {
              background: #f3f4f6;
              color: #4b5563;
              font-weight: 500;
            }
            
            .due-date {
              font-weight: 700;
              text-align: center;
              font-size: 7px;
              padding: 0.1cm;
              border-radius: 3px;
            }
            
            .page-footer {
              margin-top: 0.8cm;
              text-align: center;
              padding-top: 0.4cm;
              border-top: 1px solid #e2e8f0;
              font-size: 9px;
              color: #64748b;
            }
            
            @media print {
              body { 
                background: white;
                margin: 0;
                padding: 0;
              }
              
              .no-print { 
                display: none !important; 
              }
              
              .print-container {
                margin: 0;
                box-shadow: none;
              }
              
              .sticker-page {
                margin: 0;
                padding: 1.2cm;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-container">
            ${printContent}
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    
    // Wait for content to load before printing
    setTimeout(() => {
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    }, 500);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'due_calibration':
        return {
          icon: <Calendar className="w-2.5 h-2.5" />,
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          text: 'Due Cal'
        };
      case 'due_service':
        return {
          icon: <Wrench className="w-2.5 h-2.5" />,
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          text: 'Due Serv'
        };
      case 'good':
        return {
          icon: <CheckCircle className="w-2.5 h-2.5" />,
          color: 'bg-green-100 text-green-800 border-green-200',
          text: 'Good'
        };
      case 'faulty':
        return {
          icon: <AlertTriangle className="w-2.5 h-2.5" />,
          color: 'bg-red-100 text-red-800 border-red-200',
          text: 'Faulty'
        };
      default:
        return {
          icon: <CheckCircle className="w-2.5 h-2.5" />,
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          text: 'Unknown'
        };
    }
  };

  const getDateInfo = (eq: Equipment) => {
    const today = new Date();
    
    // Determine which date to show as primary (next due)
    let nextDueDate = null;
    let nextDueType = '';
    let lastDate = null;
    let lastType = '';
    
    if (eq.nextCalibrationDate) {
      nextDueDate = new Date(eq.nextCalibrationDate);
      nextDueType = 'calibration';
      lastDate = eq.lastCalibrationDate ? new Date(eq.lastCalibrationDate) : null;
      lastType = 'calibration';
    } else if (eq.nextServiceDate) {
      nextDueDate = new Date(eq.nextServiceDate);
      nextDueType = 'service';
      lastDate = eq.lastServiceDate ? new Date(eq.lastServiceDate) : null;
      lastType = 'service';
    }
    
    // Format next due info
    let nextDueInfo = { text: 'NO DUE DATES', color: 'bg-gray-400 text-white' };
    
    if (nextDueDate) {
      const daysUntilDue = Math.ceil((nextDueDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      const dateStr = nextDueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      
      if (daysUntilDue <= 0) {
        nextDueInfo = { 
          text: `${nextDueType === 'calibration' ? 'CAL' : 'SERV'} OVERDUE`, 
          color: 'bg-red-500 text-white' 
        };
      } else if (daysUntilDue <= 30) {
        nextDueInfo = { 
          text: `${nextDueType === 'calibration' ? 'CAL' : 'SERV'} DUE: ${dateStr}`, 
          color: 'bg-orange-500 text-white' 
        };
      } else {
        nextDueInfo = { 
          text: `${nextDueType === 'calibration' ? 'CAL' : 'SERV'}: ${dateStr}`, 
          color: 'bg-green-500 text-white' 
        };
      }
    }
    
    // Format last date info
    let lastDateInfo = null;
    if (lastDate) {
      const dateStr = lastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      lastDateInfo = {
        text: `LAST ${lastType === 'calibration' ? 'CAL' : 'SERV'}: ${dateStr}`,
        type: lastType
      };
    }
    
    return { nextDueInfo, lastDateInfo };
  };

  if (!isOpen) return null;

  return (
    <EquipmentModal
      isOpen={isOpen}
      onClose={onClose}
      title="Sticker Preview"
      subtitle={`Preview and print equipment identification stickers`}
      size="xl"
    >
      <div className="space-y-6">
        {/* Print Controls */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 no-print">
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-900 text-lg">Ready to Print</h3>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>{selectedEquipment.length} equipment items</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>{pages.length} page{pages.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-500" />
                <span>A4 Paper • Portrait • 12 stickers/page</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-300">
              <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                Copies:
              </label>
              <select
                value={copies}
                onChange={(e) => setCopies(Number(e.target.value))}
                className="border-0 bg-transparent text-sm font-medium focus:ring-0 focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num}</option>
                ))}
              </select>
            </div>
            
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
            >
              <Printer className="w-5 h-5" />
              Print Stickers
            </button>
            
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              <X className="w-5 h-5" />
              Close
            </button>
          </div>
        </div>

        {/* Sticker Pages Preview */}
        <div className="bg-gray-50 p-4 rounded-xl no-print border border-gray-200">
          <div className="max-w-6xl mx-auto">
            <div ref={printRef} className="bg-white rounded-lg shadow-sm p-4">
              {pages.map((page, pageIndex) => (
                <div key={pageIndex} className="sticker-page bg-white rounded-lg mb-6 border border-gray-300">
                  {/* Page Header */}
                  <div className="page-header text-center">
                    <h1 className="page-title font-bold text-gray-900">
                      Equipment Identification Stickers
                    </h1>
                    <p className="page-subtitle text-gray-600">
                      Generated on {new Date().toLocaleDateString()} • Page {pageIndex + 1} of {pages.length}
                    </p>
                  </div>

                  {/* Sticker Grid */}
                  <div className="sticker-grid">
                    {page.map((eq, stickerIndex) => {
                      const statusConfig = getStatusConfig(eq.status);
                      const { nextDueInfo, lastDateInfo } = getDateInfo(eq);
                      
                      return (
                        <div
                          key={`${eq.id}-${stickerIndex}`}
                          className="sticker bg-white border border-gray-300 rounded"
                        >
                          {/* Header */}
                          <div className="sticker-header">
                            <div className="flex-1 mr-2">
                              <div className="equipment-name font-bold text-gray-900">
                                {eq.equipmentName}
                              </div>
                              <div className="equipment-id text-gray-500">
                                ID: {eq.equipmentId}
                              </div>
                            </div>
                            <div className={`status-badge ${statusConfig.color} border`}>
                              {statusConfig.icon}
                            </div>
                          </div>

                          {/* Details */}
                          <div className="sticker-details">
                            <div className="detail-row">
                              <span className="detail-label">Model:</span>
                              <span className="detail-value truncate">
                                {eq.model}
                              </span>
                            </div>
                            
                            <div className="detail-row">
                              <span className="detail-label">Serial:</span>
                              <span className="detail-value truncate">
                                {eq.serialNumber}
                              </span>
                            </div>
                            
                            <div className="detail-row">
                              <span className="detail-label">Dept:</span>
                              <span className="detail-value truncate">
                                {eq.department}
                              </span>
                            </div>
                          </div>

                          {/* Date Information */}
                          <div className="date-info">
                            {lastDateInfo && (
                              <div className="date-row last-date">
                                <span>{lastDateInfo.text}</span>
                              </div>
                            )}
                            <div className={`due-date ${nextDueInfo.color}`}>
                              {nextDueInfo.text}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Page Footer */}
                  <div className="page-footer text-gray-500">
                    Generated by Equipment Management System • {new Date().getFullYear()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Print Instructions */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6 no-print">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="space-y-3">
              <h4 className="font-semibold text-amber-900">Printing Instructions</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-amber-800">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>Use A4 paper (standard letter size)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>Print in portrait orientation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>Set margins to &quot;Default&quot; or &quot;Minimum&quot;</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>Use standard sticker/label sheets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>Check &quot;Background graphics&quot; in print settings</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    <span>Test print 1 page first</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </EquipmentModal>
  );
};