/**
 * Leave Type Model
 */
export interface LeaveType {
    id: number;
    name: string;
    status?: string;
}

/**
 * Leave Request Status Enum
 */
export enum LeaveRequestStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected',
    CANCELLED = 'Cancelled'
}

/**
 * Leave Request Model
 */
export interface LeaveRequest {
    requestId: number;
    leaveType: string;
    leaveTypeId?: number;
    fromDate: string | Date;
    toDate: string | Date;
    reason: string;
    status: LeaveRequestStatus | string;
    userId?: number;
    createdAt?: string | Date;
    updatedAt?: string | Date;
}

/**
 * Create Leave Request Request
 */
export interface CreateLeaveRequestRequest {
    leavetypeId: number;
    fromDate: string;
    toDate: string;
    reason: string;
}

/**
 * Update Leave Request Request
 */
export interface UpdateLeaveRequestRequest {
    leavetypeId: number;
    fromDate: string;
    toDate: string;
    reason: string;
}

/**
 * Leave Request Response
 */
export interface LeaveRequestResponse {
    requestId: number;
    leaveType: string;
    leaveTypeId?: number;
    fromDate: string;
    toDate: string;
    reason: string;
    status: string;
    employeeId?: string | number;
    employeeFullName?: string;
    employeeEmail?: string;
    userId?: number;
    adminId?: number;
    adminFullName?: string | null;
    adminName?: string | null; // Deprecated: use adminFullName
    rejectionReason?: string | null;
    processedDate?: string | Date;
    createdAt?: string | Date;
    updatedAt?: string | Date;
    // Deprecated fields for backward compatibility
    userFullName?: string; // Deprecated: use employeeFullName
    userEmail?: string; // Deprecated: use employeeEmail
}

/**
 * Reject Leave Request Request
 */
export interface RejectLeaveRequestRequest {
    rejectReason: string;
}

