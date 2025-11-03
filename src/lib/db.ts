// lib/db.ts
import Dexie, { Table } from 'dexie';
import { Equipment, CalibrationRecord, ServiceRecord, Report, Department, StickerTemplate } from '@/types/equipment';
import { User } from '@/types/auth';

export class EquipTrackDB extends Dexie {
  equipment!: Table<Equipment, string>;
  calibrations!: Table<CalibrationRecord, string>;
  services!: Table<ServiceRecord, string>;
  reports!: Table<Report, string>;
  departments!: Table<Department, string>;
  stickerTemplates!: Table<StickerTemplate, string>;
  users!: Table<User, string>;

  constructor() {
    super('EquipTrackDB');
    
    // Version 7: Current schema version
    this.version(7).stores({
      equipment: 'id, equipmentId, equipmentName, department, status, nextCalibrationDate, nextServiceDate, calibrationInterval, serviceInterval, createdAt, updatedAt',
      calibrations: 'id, equipmentId, equipmentName, datePerformed, nextDueDate, AssignedTo, calibrationType, status',
      services: 'id, equipmentId, equipmentName, datePerformed, nextDueDate, performedBy, serviceType, serviceProvider, status',
      reports: 'id, equipmentId, equipmentName, reportDate, status, priority, assignedTechnician',
      departments: 'id, name, headOfDepartment, email, phone, createdAt, updatedAt',
      stickerTemplates: 'id, name, type,equipmentIds, createdAt',
      users: 'id, email, name, createdAt, updatedAt'
    }).upgrade(trans => {
      return trans.table('services').toCollection().modify(service => {
        service.serviceProvider = service.serviceProvider || 'internal';
        service.assignedTo = service.assignedTo || service.performedBy;
        service.status = service.status || 'pass';
        service.failureReason = service.failureReason || '';
        service.missingParts = service.missingParts || [];
        service.toolsUsed = service.toolsUsed || [];
        service.company = service.company || '';
      });
    });
  }

  // Authentication methods
  async findUserByEmail(email: string): Promise<User | undefined> {
    return this.users.where('email').equals(email).first();
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const id = crypto.randomUUID();
    const now = new Date();
    
    const user: User = {
      ...userData,
      id,
      createdAt: now,
      updatedAt: now,
    };
    
    await this.users.add(user);
    return id;
  }

  async isEmailUnique(email: string): Promise<boolean> {
    const existing = await this.findUserByEmail(email);
    return !existing;
  }

  async updateUser(userId: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<void> {
    await this.users.update(userId, {
      ...updates,
      updatedAt: new Date()
    });
  }

  async deleteUser(userId: string): Promise<void> {
    await this.users.delete(userId);
  }

  async getAllUsers(): Promise<User[]> {
    return this.users.toArray();
  }

  // Helper method to calculate next due date
  calculateNextDueDate(lastDate: Date, interval: 6 | 12 | 24): Date {
    const nextDate = new Date(lastDate);
    nextDate.setMonth(nextDate.getMonth() + interval);
    return nextDate;
  }

  // Enhanced equipment status logic with calibration AND service status
  async updateEquipmentStatus(equipmentId: string): Promise<void> {
    const equipment = await this.equipment.get(equipmentId);
    if (!equipment) return;

    const now = new Date();
    let newStatus: Equipment['status'] = 'good';

    // Priority 1: Check for open reports
    const openReports = await this.reports
      .where('equipmentId').equals(equipmentId)
      .and(report => report.status === 'open' || report.status === 'in_progress')
      .toArray();

    if (openReports.length > 0) {
      newStatus = 'faulty';
    } 
    // Priority 2: Check for failed calibration or service
    else {
      // Get the most recent calibration record
      const latestCalibration = await this.calibrations
        .where('equipmentId')
        .equals(equipmentId)
        .reverse()
        .sortBy('datePerformed')
        .then(calibrations => calibrations[0]);

      // Get the most recent service record
      const latestService = await this.services
        .where('equipmentId')
        .equals(equipmentId)
        .reverse()
        .sortBy('datePerformed')
        .then(services => services[0]);

      // If either latest calibration or service failed, mark as faulty
      if ((latestCalibration && latestCalibration.status === 'fail') || 
          (latestService && latestService.status === 'fail')) {
        newStatus = 'faulty';
      }
      // Priority 3: Check for due dates
      else if (equipment.nextCalibrationDate && new Date(equipment.nextCalibrationDate) <= now) {
        newStatus = 'due_calibration';
      } else if (equipment.nextServiceDate && new Date(equipment.nextServiceDate) <= now) {
        newStatus = 'due_service';
      }
    }

    if (equipment.status !== newStatus) {
      await this.equipment.update(equipmentId, {
        status: newStatus,
        updatedAt: new Date()
      });
    }
  }

  // Enhanced calibration methods with automatic status updates
  async addCalibrationWithStatusUpdate(calibrationData: Omit<CalibrationRecord, 'id'>): Promise<string> {
    const id = crypto.randomUUID();
    
    await this.calibrations.add({
      ...calibrationData,
      id,
    });

    // Update equipment's next calibration date
    await this.equipment.update(calibrationData.equipmentId, {
      lastCalibrationDate: calibrationData.datePerformed,
      nextCalibrationDate: calibrationData.nextDueDate,
      updatedAt: new Date()
    });

    // Update equipment status based on calibration result
    await this.updateEquipmentStatus(calibrationData.equipmentId);

    return id;
  }

  async updateCalibrationWithStatusUpdate(calibrationId: string, updates: Partial<CalibrationRecord>): Promise<void> {
    await this.calibrations.update(calibrationId, updates);

    // Get the calibration to find equipment ID
    const calibration = await this.calibrations.get(calibrationId);
    if (calibration) {
      // If dates are updated, update equipment dates too
      if (updates.datePerformed || updates.nextDueDate) {
        await this.equipment.update(calibration.equipmentId, {
          ...(updates.datePerformed && { lastCalibrationDate: updates.datePerformed }),
          ...(updates.nextDueDate && { nextCalibrationDate: updates.nextDueDate }),
          updatedAt: new Date()
        });
      }
      
      // Always update equipment status when calibration is updated
      await this.updateEquipmentStatus(calibration.equipmentId);
    }
  }

  async deleteCalibrationWithStatusUpdate(calibrationId: string): Promise<void> {
    const calibration = await this.calibrations.get(calibrationId);
    if (!calibration) return;

    await this.calibrations.delete(calibrationId);
    
    // Update equipment status after calibration deletion
    await this.updateEquipmentStatus(calibration.equipmentId);
  }

  // Enhanced service methods with automatic status updates
  async addServiceWithStatusUpdate(serviceData: Omit<ServiceRecord, 'id'>): Promise<string> {
    const id = crypto.randomUUID();
    
    const service: ServiceRecord = {
      ...serviceData,
      id,
    };

    await this.services.add(service);

    // Update equipment's next service date
    await this.equipment.update(serviceData.equipmentId, {
      lastServiceDate: serviceData.datePerformed,
      nextServiceDate: serviceData.nextDueDate,
      updatedAt: new Date()
    });

    // Update equipment status based on service result
    await this.updateEquipmentStatus(serviceData.equipmentId);

    return id;
  }

  async updateServiceWithStatusUpdate(serviceId: string, updates: Partial<ServiceRecord>): Promise<void> {
    await this.services.update(serviceId, updates);

    // Get the service to find equipment ID
    const service = await this.services.get(serviceId);
    if (service) {
      // If dates are updated, update equipment dates too
      if (updates.datePerformed || updates.nextDueDate) {
        await this.equipment.update(service.equipmentId, {
          ...(updates.datePerformed && { lastServiceDate: updates.datePerformed }),
          ...(updates.nextDueDate && { nextServiceDate: updates.nextDueDate }),
          updatedAt: new Date()
        });
      }
      
      // Always update equipment status when service is updated
      await this.updateEquipmentStatus(service.equipmentId);
    }
  }

  async deleteServiceWithStatusUpdate(serviceId: string): Promise<void> {
    const service = await this.services.get(serviceId);
    if (!service) return;

    await this.services.delete(serviceId);
    
    // Update equipment status after service deletion
    await this.updateEquipmentStatus(service.equipmentId);
  }

  // Equipment methods
  async getEquipmentByName(name: string): Promise<Equipment | undefined> {
    return this.equipment.where('equipmentName').equals(name).first();
  }

  async searchEquipmentByName(searchTerm: string): Promise<Equipment[]> {
    return this.equipment
      .filter(equipment => 
        equipment.equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        equipment.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        equipment.equipmentId.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .toArray();
  }

  async isEquipmentIdUnique(equipmentId: string, excludeId?: string): Promise<boolean> {
    const existing = await this.equipment
      .where('equipmentId')
      .equals(equipmentId)
      .first();
    
    return !existing || existing.id === excludeId;
  }

  // Department methods
  async getDepartmentByName(name: string): Promise<Department | undefined> {
    return this.departments.where('name').equals(name).first();
  }

  async searchDepartments(searchTerm: string): Promise<Department[]> {
    return this.departments
      .filter(department => 
        department.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        department.headOfDepartment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        department.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .toArray();
  }

  async getEquipmentByDepartment(departmentId: string): Promise<Equipment[]> {
    return this.equipment
      .where('department')
      .equals(departmentId)
      .toArray();
  }

  async getDepartmentEquipmentStats(departmentId: string): Promise<{
    total: number;
    good: number;
    faulty: number;
    dueCalibration: number;
    dueService: number;
  }> {
    const equipment = await this.getEquipmentByDepartment(departmentId);
    
    return {
      total: equipment.length,
      good: equipment.filter(e => e.status === 'good').length,
      faulty: equipment.filter(e => e.status === 'faulty').length,
      dueCalibration: equipment.filter(e => e.status === 'due_calibration').length,
      dueService: equipment.filter(e => e.status === 'due_service').length
    };
  }

  async isDepartmentNameUnique(name: string, excludeId?: string): Promise<boolean> {
    const existing = await this.departments
      .where('name')
      .equals(name)
      .first();
    
    return !existing || existing.id === excludeId;
  }

  async updateDepartment(departmentId: string, updates: Partial<Department>): Promise<void> {
    await this.departments.update(departmentId, {
      ...updates,
      updatedAt: new Date()
    });
  }

  async deleteDepartment(departmentId: string, reassignToDepartmentId?: string): Promise<void> {
    if (reassignToDepartmentId) {
      await this.equipment
        .where('department')
        .equals(departmentId)
        .modify({
          department: reassignToDepartmentId,
          updatedAt: new Date()
        });
    } else {
      await this.equipment
        .where('department')
        .equals(departmentId)
        .modify({
          department: '',
          updatedAt: new Date()
        });
    }

    await this.departments.delete(departmentId);
  }

  async getDepartmentsWithStats(): Promise<(Department & {
    equipmentCount: number;
    goodCount: number;
    faultyCount: number;
    dueCalibrationCount: number;
    dueServiceCount: number;
  })[]> {
    const allDepartments = await this.departments.toArray();
    const departmentsWithStats = await Promise.all(
      allDepartments.map(async (dept) => {
        const stats = await this.getDepartmentEquipmentStats(dept.id);
        return {
          ...dept,
          equipmentCount: stats.total,
          goodCount: stats.good,
          faultyCount: stats.faulty,
          dueCalibrationCount: stats.dueCalibration,
          dueServiceCount: stats.dueService,
        };
      })
    );
    return departmentsWithStats;
  }

  // Report methods
  async addReport(reportData: Omit<Report, 'id'>): Promise<string> {
    const id = crypto.randomUUID();
    const report: Report = {
      ...reportData,
      id,
    };

    await this.reports.add(report);
    await this.updateEquipmentStatus(reportData.equipmentId);
    return id;
  }

  async updateReport(id: string, updates: Partial<Report>): Promise<void> {
    await this.reports.update(id, {
      ...updates,
      ...(updates.status === 'resolved' || updates.status === 'closed' ? { resolvedDate: new Date() } : {})
    });
    
    // If report status changes, update equipment status
    if (updates.status) {
      const report = await this.reports.get(id);
      if (report) {
        await this.updateEquipmentStatus(report.equipmentId);
      }
    }
  }

  async deleteReport(id: string): Promise<void> {
    const report = await this.reports.get(id);
    
    if (!report) {
      throw new Error('Report not found');
    }

    const equipmentId = report.equipmentId;
    
    await this.reports.delete(id);
    
    // Update equipment status after report deletion
    await this.updateEquipmentStatus(equipmentId);
  }
}

export const db = new EquipTrackDB();