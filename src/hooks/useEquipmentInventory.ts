import { useEquipment } from './useEquipment';
import { useEquipmentCalibrations } from './useEquipmentCalibrations';
import { useEquipmentServices } from './useEquipmentServices';
import { useEquipmentReports } from './useEquipmentReports';
import { CalibrationRecord, ServiceRecord, Report } from '@/types/equipment';
import { db } from '@/lib/db';

export const useEquipmentInventory = () => {
  const equipmentHook = useEquipment();
  const calibrationsHook = useEquipmentCalibrations();
  const servicesHook = useEquipmentServices();
  const reportsHook = useEquipmentReports();

  const addCalibration = async (calibrationData: Omit<CalibrationRecord, 'id'>) => {
    // Use the enhanced method that automatically updates equipment status
    await db.addCalibrationWithStatusUpdate(calibrationData);
  };

  const updateCalibration = async (id: string, updates: Partial<CalibrationRecord>) => {
    // Use the enhanced method that automatically updates equipment status
    await db.updateCalibrationWithStatusUpdate(id, updates);
  };

  const deleteCalibration = async (id: string) => {
    // Use the enhanced method that automatically updates equipment status
    await db.deleteCalibrationWithStatusUpdate(id);
  };

  const addService = async (serviceData: Omit<ServiceRecord, 'id'>) => {
    // Use the enhanced method that automatically updates equipment status
    await db.addServiceWithStatusUpdate(serviceData);
  };

  const updateService = async (id: string, updates: Partial<ServiceRecord>) => {
    // Use the enhanced method that automatically updates equipment status
    await db.updateServiceWithStatusUpdate(id, updates);
  };

  const deleteService = async (id: string) => {
    // Use the enhanced method that automatically updates equipment status
    await db.deleteServiceWithStatusUpdate(id);
  };

  const addReport = async (reportData: Omit<Report, 'id'>) => {
    const report: Report = {
      ...reportData,
      id: crypto.randomUUID(),
    };

    await db.reports.add(report);
    await db.updateEquipmentStatus(reportData.equipmentId);
  };

  const updateReport = async (id: string, updates: Partial<Report>) => {
    await db.reports.update(id, {
      ...updates,
      ...(updates.status === 'resolved' || updates.status === 'closed' ? { resolvedDate: new Date() } : {})
    });
    
    // If report status changes, update equipment status
    if (updates.status) {
      const report = await db.reports.get(id);
      if (report) {
        await db.updateEquipmentStatus(report.equipmentId);
      }
    }
  };

  const deleteReport = async (id: string) => {
    try {
      const report = await db.reports.get(id);
      
      if (!report) {
        throw new Error('Report not found');
      }

      const equipmentId = report.equipmentId;
      
      await db.reports.delete(id);
      
      // Update equipment status after report deletion
      await db.updateEquipmentStatus(equipmentId);
      
    } catch (error) {
      console.error('Error in deleteReport:', error);
      throw error;
    }
  };

  const getEquipmentSummary = () => {
    const equipment = equipmentHook.equipment;
    
    return {
      total: equipment.length,
      good: equipment.filter(e => e.status === 'good').length,
      faulty: equipment.filter(e => e.status === 'faulty').length,
      dueCalibration: equipment.filter(e => e.status === 'due_calibration').length,
      dueService: equipment.filter(e => e.status === 'due_service').length,
    };
  };

  const getCalibrationsSummary = () => {
    const calibrations = calibrationsHook.calibrations;
    const equipment = equipmentHook.equipment;
    
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    return {
      total: calibrations.length,
      overdue: equipment.filter(e => 
        e.nextCalibrationDate && new Date(e.nextCalibrationDate) < today
      ).length,
      dueSoon: equipment.filter(e => 
        e.nextCalibrationDate && 
        new Date(e.nextCalibrationDate) > today && 
        new Date(e.nextCalibrationDate) <= thirtyDaysFromNow
      ).length,
      upToDate: equipment.filter(e => 
        e.nextCalibrationDate && new Date(e.nextCalibrationDate) > thirtyDaysFromNow
      ).length,
    };
  };

  const getServicesSummary = () => {
    const services = servicesHook.services;
    const equipment = equipmentHook.equipment;
    
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    return {
      total: services.length,
      preventive: services.filter(s => s.serviceType === 'preventive').length,
      corrective: services.filter(s => s.serviceType === 'corrective').length,
      internal: services.filter(s => s.serviceProvider === 'internal').length,
      external: services.filter(s => s.serviceProvider === 'external').length,
      passed: services.filter(s => s.status === 'pass').length,
      failed: services.filter(s => s.status === 'fail').length,
      overdue: equipment.filter(e => 
        e.nextServiceDate && new Date(e.nextServiceDate) < today
      ).length,
      dueSoon: equipment.filter(e => 
        e.nextServiceDate && 
        new Date(e.nextServiceDate) > today && 
        new Date(e.nextServiceDate) <= thirtyDaysFromNow
      ).length,
      upToDate: equipment.filter(e => 
        e.nextServiceDate && new Date(e.nextServiceDate) > thirtyDaysFromNow
      ).length,
    };
  };

  const getReportsSummary = () => {
    const reports = reportsHook.reports;
    
    return {
      total: reports.length,
      open: reports.filter(r => r.status === 'open').length,
      inProgress: reports.filter(r => r.status === 'in_progress').length,
      resolved: reports.filter(r => r.status === 'resolved').length,
      closed: reports.filter(r => r.status === 'closed').length,
      critical: reports.filter(r => r.priority === 'critical').length,
    };
  };

  return {
    // Equipment
    equipment: equipmentHook.equipment,
    equipmentLoading: equipmentHook.loading,
    equipmentError: equipmentHook.error,
    addEquipment: equipmentHook.addEquipment,
    updateEquipment: equipmentHook.updateEquipment,
    deleteEquipment: equipmentHook.deleteEquipment,
    getEquipmentById: equipmentHook.getEquipmentById,

    // Calibrations
    calibrations: calibrationsHook.calibrations,
    addCalibration,
    updateCalibration,
    deleteCalibration,
    getCalibrationsSummary,

    // Services
    services: servicesHook.services,
    addService,
    updateService,
    deleteService,
    getServicesSummary,

    // Reports
    reports: reportsHook.reports,
    addReport,
    updateReport,
    deleteReport,
    getReportsSummary,

    // Summary
    getEquipmentSummary,
  };
};