/**
 * Timekeeping Status Enum
 */
export enum TimekeepingStatus {
    NOT_STARTED = 'NOT_STARTED',
    CHECKED_IN = 'CHECKED_IN',
    COMPLETED = 'COMPLETED',
    PENDING = 'PENDING'
}

/**
 * Action Needed Enum
 */
export enum ActionNeeded {
    CHECK_IN = 'CHECK_IN',
    CHECK_OUT = 'CHECK_OUT',
    NONE = 'NONE'
}

/**
 * Today Status Response
 */
export interface TodayStatusResponse {
    hasRecord: boolean;
    canCheckIn: boolean;
    canCheckOut: boolean;
    isCompleted: boolean;
    workDate: string;
    checkIn?: string | null;
    checkOut?: string | null;
    status: "Pending" | "Confirmed" | "Error" | null;
    actionNeeded: ActionNeeded | string;
    completed?: boolean; // Deprecated: use isCompleted
    workHours?: number;
    overtimeHours?: number;
    requiredWorkHours?: number;
    expectedCheckInTime?: string;
    expectedCheckOutTime?: string;
    reason?: string;
    adminNote?: string;
    // Holiday information
    isHoliday?: boolean | null;
    holidayName?: string | null;
}

/**
 * Timekeeping Record
 */
export interface TimekeepingRecord {
    id?: string | number;
    employeeId?: string | number;
    employeeFullName?: string;
    employeeEmail?: string;
    userId?: string | number; // Deprecated, use employeeId
    workDate: string | Date;
    checkIn?: string | Date | null;
    checkOut?: string | Date | null;
    requiredWorkHours?: number;
    workHours?: number;
    overtimeHours?: number;
    expectedCheckInTime?: string;
    expectedCheckOutTime?: string;
    reason?: string;
    adminNote?: string;
    status?: string;
    notes?: string; // Deprecated, use reason
    createdAt?: string | Date;
    updatedAt?: string | Date;
    // Holiday information
    isHoliday?: boolean | null;
    holidayName?: string | null;
}

/**
 * Check In Response
 */
export interface CheckInResponse {
    id: string | number;
    employeeId: string | number;
    employeeFullName?: string;
    employeeEmail?: string;
    userId?: string | number; // Deprecated, use employeeId
    workDate: string;
    checkIn: string | null;
    checkOut: string | null;
    requiredWorkHours?: number;
    workHours?: number;
    overtimeHours?: number;
    expectedCheckInTime?: string;
    expectedCheckOutTime?: string;
    reason?: string | null;
    adminNote?: string | null;
    status: "Pending" | "Confirmed" | "Error";
    createdAt?: string;
    updatedAt?: string;
    // Holiday information
    isHoliday?: boolean | null;
    holidayName?: string | null;
}

/**
 * Check Out Response
 */
export interface CheckOutResponse {
    id: string | number;
    employeeId: string | number;
    employeeFullName?: string;
    employeeEmail?: string;
    userId?: string | number; // Deprecated, use employeeId
    workDate: string;
    checkIn: string | null;
    checkOut: string | null;
    requiredWorkHours?: number;
    workHours: number;
    overtimeHours?: number;
    expectedCheckInTime?: string;
    expectedCheckOutTime?: string;
    reason?: string | null;
    adminNote?: string | null;
    status: "Pending" | "Confirmed" | "Error";
    createdAt?: string;
    updatedAt?: string;
    // Holiday information
    isHoliday?: boolean | null;
    holidayName?: string | null;
}

