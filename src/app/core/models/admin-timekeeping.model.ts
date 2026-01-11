import { TimekeepingRecord } from './timekeeping.model';

/**
 * Approve Timekeeping Request
 */
export interface ApproveTimekeepingRequest {
    adminNote?: string;
}

/**
 * Reject Timekeeping Request
 */
export interface RejectTimekeepingRequest {
    reason: string;
    correctedTimeIn?: string;
    correctedTimeOut?: string;
}

/**
 * Batch Approve Request
 */
export interface BatchApproveRequest {
    recordIds: (string | number)[];
    adminNote?: string;
}

/**
 * Batch Reject Request
 */
export interface BatchRejectRequest {
    recordIds: (string | number)[];
    reason: string;
}

/**
 * Update Timekeeping Request
 */
export interface UpdateTimekeepingRequest {
    checkIn?: string;
    checkOut?: string;
    reason?: string;
    adminNote?: string;
}

/**
 * Mark Error Request
 */
export interface MarkErrorRequest {
    reason?: string;
}

/**
 * Timekeeping Statistics
 */
export interface TimekeepingStatistics {
    totalPending: number;
    totalConfirmed: number;
    totalError: number;
    totalRecords: number;
}

/**
 * Timekeeping Status Enum for Admin
 */
export enum AdminTimekeepingStatus {
    PENDING = 'Pending',
    CONFIRMED = 'Confirmed',
    ERROR = 'Error'
}

