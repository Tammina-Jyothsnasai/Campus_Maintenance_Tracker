export type RequestStatus = 'open' | 'in_progress' | 'resolved';

export interface MaintenanceRequest {
  request_id: number;
  location: string;
  description: string;
  status: RequestStatus;
  reported_by_user_id?: number | null;
  reported_by_name?: string | null;
  reported_by_campus_id?: string | null;
}

export interface CreateRequestPayload {
  location: string;
  description: string;
  reported_by_user_id?: number;
}

export interface UpdateStatusPayload {
  status: RequestStatus;
}

export type UserRole = 'student' | 'staff';

export interface CampusUser {
  user_id: number;
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  campusId: string;
  created_at?: string | null;
  last_login_at?: string | null;
}

export interface ApiUserDto {
  user_id: number;
  full_name: string;
  email: string;
  role: UserRole;
  department: string;
  campus_id: string;
  created_at?: string | null;
  last_login_at?: string | null;
}

export interface DemoAccount {
  full_name: string;
  email: string;
  password: string;
  role: UserRole;
  department: string;
  campus_id: string;
}

export interface LoginLogEntry {
  log_id: number;
  user_id: number;
  role: UserRole;
  action_type: 'login' | 'register';
  logged_in_at: string;
  full_name: string;
  email: string;
  department: string;
  campus_id: string;
}

export interface AuthActivityResponse {
  logs: LoginLogEntry[];
  users: ApiUserDto[];
}

export type FacilityCategory =
  | 'Electrical & Lighting'
  | 'Cooling & HVAC'
  | 'Plumbing & Water'
  | 'IT & Lab Systems'
  | 'Furniture & Civil'
  | 'General Maintenance';

export type PriorityLevel = 'High' | 'Medium' | 'Normal';

export interface CampusNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  requestId?: number;
}
