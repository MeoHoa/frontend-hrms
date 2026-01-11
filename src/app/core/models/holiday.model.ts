/**
 * Holiday Model
 * Model cho lịch nghỉ lễ
 */
export interface Holiday {
    holidayId: number;
    holidayName: string;
    holidayDate: string | Date;
    createdAt?: string | Date;
}

/**
 * Create Holiday Request
 */
export interface CreateHolidayRequest {
    holidayName: string;
    holidayDate: string; // YYYY-MM-DD format
}

/**
 * Update Holiday Request
 */
export interface UpdateHolidayRequest {
    holidayName?: string;
    holidayDate?: string; // YYYY-MM-DD format
}

/**
 * Holiday Response (same as Holiday for now)
 */
export interface HolidayResponse extends Holiday {}

