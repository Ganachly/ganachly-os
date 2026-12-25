export type EmploymentType = "full_time" | "part_time" | "contract" | "event_casual";
export type EmploymentStatus = "active" | "on_leave" | "resigned" | "terminated";
export type AttendanceStatus = "present" | "absent" | "half_day" | "leave" | "holiday" | "off";
export type ShiftStatus = "scheduled" | "completed" | "missed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type PayBasis = "monthly" | "daily" | "hourly";
export type SalaryPaymentStatus = "draft" | "approved" | "paid";

export interface EmployeeRow {
  id: string;
  employeeCode: string;
  fullName: string;
  roleTitle: string;
  phone: string;
  email: string;
  emergencyContact: string;
  joiningDate: string;
  employmentType: EmploymentType;
  employmentStatus: EmploymentStatus;
  notes: string;
}

export interface EmployeeAttendanceRow {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  attendanceDate: string;
  status: AttendanceStatus;
  checkInTime: string;
  checkOutTime: string;
  hoursWorked: string;
  notes: string;
}

export interface EmployeeShiftRow {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  shiftDate: string;
  shiftName: string;
  startTime: string;
  endTime: string;
  status: ShiftStatus;
  notes: string;
}

export interface EmployeeTaskRow {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  title: string;
  description: string;
  dueDate: string | null;
  priority: TaskPriority;
  status: TaskStatus;
}

export interface EmployeeCompensationRow {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  payBasis: PayBasis;
  baseSalary: string;
  hraAllowance: string;
  otherAllowances: string;
  defaultDeductions: string;
  bankName: string;
  bankAccountMasked: string;
  ifscCode: string;
  effectiveFrom: string;
  notes: string;
}

export interface SalaryRecordRow {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  periodMonth: number;
  periodYear: number;
  daysWorked: string;
  grossSalary: string;
  overtimeBonus: string;
  advancesDeducted: string;
  otherDeductions: string;
  netPayable: string;
  paymentStatus: SalaryPaymentStatus;
  paymentDate: string | null;
  paymentMethod: string;
  referenceNumber: string;
  notes: string;
}

export interface EmployeeDetailData extends EmployeeRow {
  attendance: EmployeeAttendanceRow[];
  shifts: EmployeeShiftRow[];
  tasks: EmployeeTaskRow[];
}
