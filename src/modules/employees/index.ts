import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listEmployees,
  getEmployeeDetail,
  listEmployeeAttendance,
  listEmployeeShifts,
  listEmployeeTasks,
  listEmployeeCompensation,
  listSalaryRecords,
} from "./repository";
export { calculateNetSalary } from "./payroll";
export { EmployeesClient } from "./components/EmployeesClient";
export { AttendanceClient } from "./components/AttendanceClient";
export { ShiftsClient } from "./components/ShiftsClient";
export { EmployeeTasksClient } from "./components/EmployeeTasksClient";
export { PayrollClient } from "./components/PayrollClient";
export type {
  EmploymentType,
  EmploymentStatus,
  AttendanceStatus,
  ShiftStatus,
  TaskPriority,
  TaskStatus,
  PayBasis,
  SalaryPaymentStatus,
  EmployeeRow,
  EmployeeAttendanceRow,
  EmployeeShiftRow,
  EmployeeTaskRow,
  EmployeeCompensationRow,
  SalaryRecordRow,
  EmployeeDetailData,
} from "./types";

/**
 * Public entrypoint for the "Employees" module.
 * Other modules MUST import strictly from "@/modules/employees".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["employees"]!;
export type { ModuleContract };
