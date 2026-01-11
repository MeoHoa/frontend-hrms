/**
 * Position Enum
 * Danh sách các chức vụ trong hệ thống
 */
export enum Position {
    ADMINISTRATOR = 'Administrator',
    MANAGER = 'Manager',
    HR_MANAGER = 'HR Manager',
    HR_OFFICER = 'HR Officer',
    ACCOUNTANT = 'Accountant',
    RECRUITER = 'Recruiter',
    TRAINING_OFFICER = 'Training Officer',
    PAYROLL_OFFICER = 'Payroll Officer',
    EMPLOYEE = 'Employee',
    INTERN = 'Intern'
}

/**
 * Position Option cho dropdown/select
 */
export interface PositionOption {
    id: string;
    name: string;
    label: string;
}

/**
 * Danh sách Position Options
 */
export const POSITION_OPTIONS: PositionOption[] = [
    { id: 'Administrator', name: 'Administrator', label: 'Quản trị viên' },
    { id: 'Manager', name: 'Manager', label: 'Quản lý' },
    { id: 'HR Manager', name: 'HR Manager', label: 'Trưởng phòng Nhân sự' },
    { id: 'HR Officer', name: 'HR Officer', label: 'Nhân viên Nhân sự' },
    { id: 'Accountant', name: 'Accountant', label: 'Kế toán' },
    { id: 'Recruiter', name: 'Recruiter', label: 'Tuyển dụng' },
    { id: 'Training Officer', name: 'Training Officer', label: 'Đào tạo' },
    { id: 'Payroll Officer', name: 'Payroll Officer', label: 'Chấm công - Lương' },
    { id: 'Employee', name: 'Employee', label: 'Nhân viên' },
    { id: 'Intern', name: 'Intern', label: 'Thực tập sinh' }
];

/**
 * Lấy label tiếng Việt từ position name
 */
export function getPositionLabel(positionName: string | null | undefined): string {
    if (!positionName) return '-';
    const option = POSITION_OPTIONS.find(p => p.name === positionName || p.id === positionName);
    return option ? option.label : positionName;
}

