export interface Equipment {
  id: string;
  equipmentName: string;
  model: string;
  serialNumber: string;
  equipmentId: string;
  department: string;
  status: 'good' | 'faulty' | 'due_calibration' | 'due_service';
  lastCalibrationDate?: Date;
  nextCalibrationDate?: Date;
  lastServiceDate?: Date;
  nextServiceDate?: Date;
  calibrationInterval: 6 | 12 | 24; // Added 24 months option
  serviceInterval: 6 | 12 | 24; // Added 24 months option
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CalibrationRecord {
  id: string;
  equipmentId: string;
  equipmentName: string;
  datePerformed: Date;
  nextDueDate: Date;
  AssignedTo: string;
  certificateNumber?: string;
  notes?: string;
  calibrationType: 'internal' | 'external';
  technician?: string; // For internal calibrations
  company?: string; // For external calibrations
  status: 'pass' | 'fail';
  activityDescription?: string;
  calibrationInterval?: 6 | 12 | 24; // Added this missing field
}

export interface ServiceRecord {
  id: string;
  equipmentId: string;
  equipmentName: string;
  datePerformed: Date;
  nextDueDate: Date;
  performedBy: string;
  serviceType: 'preventive' | 'corrective';
  description: string;
  partsReplaced?: string[];
  notes?: string;
  serviceProvider: 'internal' | 'external';
  company?: string; // For external services
  assignedTo: string;
  status: 'pass' | 'fail';
  failureReason?: string; // Required if status is 'fail'
  missingParts?: string[]; // Optional for failed services
  toolsUsed?: string[]; // Optional for services
}

export interface Report {
  id: string;
  equipmentId: string;
  equipmentName: string;
  reportDate: Date;
  reportedBy: string;
  issue: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'diagnosis' | 'repair' | 'testing' | 'resolved' | 'closed';
  resolution?: string;
  resolvedDate?: Date;
  // New fields for enhanced traceability
  diagnostics: DiagnosticEntry[];
  repairActions: RepairAction[];
  handover?: HandoverRecord;
  assignedTechnician?: string;
  estimatedCompletion?: Date;
  actualCompletion?: Date;
}

export interface DiagnosticEntry {
  id: string;
  date: Date;
  technician: string;
  findings: string;
  recommendations: string;
  partsRequired?: string[];
  estimatedCost?: number;
  estimatedTime?: string; // e.g., "2-3 days"
}

export interface RepairAction {
  id: string;
  date: Date;
  technician: string;
  assignedTo: string;
  action: string;
  partsUsed: PartUsage[];
  notes: string;
  hoursWorked: number;
}

export interface PartUsage {
  id: string;
  partName: string;
  partNumber: string;
  quantity: number;
}

export interface HandoverRecord {
  id: string;
  handoverDate: Date;
  handedOverBy: string;
  receivedBy: string;
  userSignature: string; // URL to signature image or base64
  testingResults: string;
  userComments?: string; // Make this optional with ?
  satisfaction: 'poor' | 'fair' | 'good' | 'excellent';
}

// Add to your existing types
export interface StickerTemplate {
  id: string;
  name: string;
  type: 'calibration' | 'service' | 'good' | 'faulty';
  equipmentIds: string[];
  createdAt: Date;
}

export interface StickerConfig {
  size: 'small' | 'medium' | 'large';
  orientation: 'portrait' | 'landscape';
  showQRCode: boolean;
  showDates: boolean;
  showDepartment: boolean;
}

export interface Department {
  id: string;
  name: string;
  headOfDepartment: string;
  email: string;
  phone: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type EquipmentStatus = Equipment['status'];