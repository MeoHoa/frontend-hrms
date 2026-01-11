/**
 * Employee Model
 */
export interface Employee {
    employeeId?: string | number;
    fullName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string | Date;
    gender?: 'Male' | 'Female' | 'Other' | string;
    address?: string;
    position?: string;
    department?: string;
    departmentName?: string;
    departmentId?: string | number;
    positionId?: string | number;
    hireDate?: string | Date;
    status?: 'Active' | 'Inactive' | 'Suspended' | string;
    avatar?: string;
    idCard?: string;
    taxCode?: string;
    bankAccount?: string;
    bankName?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
    notes?: string;
    createdAt?: string | Date;
    updatedAt?: string | Date;
}

/**
 * Employee Create/Update Request
 */
export interface EmployeeRequest {
    fullName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string | Date;
    gender?: 'Male' | 'Female' | 'Other' | string;
    address?: string;
    position?: string | number;
    departmentId?: string | number;
    hireDate?: string | Date;
    status?: 'Active' | 'Inactive' | 'Suspended' | string;
    idCard?: string;
    taxCode?: string;
    bankAccount?: string;
    bankName?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
    notes?: string;
}

/**
 * Department Model
 */
export interface Department {
    departmentId: string | number;
    departmentName: string;
    code?: string;
    description?: string;
}

/**
 * Position Model (Legacy - có thể dùng với API)
 */
export interface Position {
    id: string | number;
    name: string;
    code?: string;
    description?: string;
}

