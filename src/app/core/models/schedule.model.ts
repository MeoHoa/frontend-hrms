/**
 * Schedule Status Enum
 */
export enum ScheduleStatus {
    ACTIVE = 'Active',
    CANCELLED = 'Cancelled',
    POSTPONED = 'Postponed',
    COMPLETED = 'Completed'
}

/**
 * Department Info Model (for schedule response)
 */
export interface DepartmentInfo {
    departmentId: number;
    departmentName: string;
}

/**
 * Employee Info Model (for schedule response)
 */
export interface EmployeeInfo {
    employeeId: number;
    employeeFullName: string;
    employeeEmail: string;
}

/**
 * Schedule Response Model
 */
export interface ScheduleResponse {
    workId: number;
    title: string;
    description?: string;
    workDate: string | Date;
    fromHour: string;
    toHour: string;
    meetingRoom?: string;
    status?: ScheduleStatus | string; // Status: Active, Cancelled, Postponed, Completed
    
    // Host information (new fields)
    hostDepartmentId?: number;
    hostDepartmentName?: string;
    hostEmployeeId?: number;
    hostEmployeeFullName?: string;
    hostEmployeeEmail?: string;
    
    // Departments and employees participating (new fields)
    departments?: DepartmentInfo[];
    employees?: EmployeeInfo[];
    
    // Legacy fields (deprecated, for backward compatibility)
    userId?: number;
    userFullName?: string;
    userEmail?: string;
    departmentId?: number;
    departmentName?: string;
    
    createdAt?: string | Date;
    updatedAt?: string | Date;
}

/**
 * Create Schedule Request Model
 */
export interface CreateScheduleRequest {
    date: string; // YYYY-MM-DD format
    title: string;
    description?: string;
    fromHour: string; // HH:mm format
    toHour: string; // HH:mm format
    hostDepartmentId: number;
    hostEmployeeId: number;
    departmentIds?: number[];
    employeeIds?: number[];
    meetingRoom?: string;
    status?: ScheduleStatus | string; // Status: Active (default), Cancelled, Postponed, Completed
}

/**
 * Update Schedule Request Model
 */
export interface UpdateScheduleRequest {
    date?: string; // YYYY-MM-DD format
    title?: string;
    description?: string;
    fromHour?: string; // HH:mm format
    toHour?: string; // HH:mm format
    hostDepartmentId?: number;
    hostEmployeeId?: number;
    departmentIds?: number[];
    employeeIds?: number[];
    meetingRoom?: string;
    status?: ScheduleStatus | string; // Status: Active, Cancelled, Postponed, Completed
}

