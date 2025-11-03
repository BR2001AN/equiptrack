import { CalibrationRecord, Department, Equipment, ServiceRecord, StickerTemplate,  Report as EquipmentReport  // Import as alias to avoid conflict
 } from "./equipment";

// auth.ts - Updated with BackupData and BackupConfig
export interface User {
  id: string;
  email: string;
  avatarUrl?: string; // Add this field
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  name: string;
  confirmPassword: string;
}

// Add these backup-related interfaces
export interface BackupData {
  equipment: Equipment[];
  calibrations: CalibrationRecord[];
  services: ServiceRecord[];
  reports: EquipmentReport[];  //
  departments: Department[];
  stickerTemplates:StickerTemplate[];
  users: User[];
  metadata: {
    version: string;
    exportedAt: string;
    recordCount: number;
  };
}

export interface BackupConfig {
  requirePassword: boolean;
  autoBackup: boolean;
  backupInterval: number; // in hours
  lastBackup?: Date;
}