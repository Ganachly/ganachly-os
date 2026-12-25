import { z } from "zod";

const numStr = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number.isFinite(Number(v)), {
    message: "Enter a valid number.",
  });

const nonNegNumStr = numStr.refine((v) => Number(v) >= 0, "Cannot be negative.");

export const saveEmployeeSchema = z.object({
  id: z.string().uuid().optional(),
  employeeCode: z.string().trim().min(2, "Code required.").max(32),
  fullName: z.string().trim().min(2, "Full name required.").max(120),
  roleTitle: z.string().trim().min(1).max(80).default("Staff"),
  phone: z.string().trim().max(24).optional().default(""),
  email: z.string().trim().max(120).optional().default(""),
  emergencyContact: z.string().trim().max(120).optional().default(""),
  joiningDate: z.string().trim().min(8),
  employmentType: z
    .enum(["full_time", "part_time", "contract", "event_casual"])
    .default("full_time"),
  employmentStatus: z
    .enum(["active", "on_leave", "resigned", "terminated"])
    .default("active"),
  notes: z.string().trim().max(500).optional().default(""),
});

export const recordAttendanceSchema = z.object({
  employeeId: z.string().uuid("Select an employee."),
  attendanceDate: z.string().trim().min(8),
  status: z.enum(["present", "absent", "half_day", "leave", "holiday", "off"]),
  checkInTime: z.string().trim().max(12).optional().default(""),
  checkOutTime: z.string().trim().max(12).optional().default(""),
  hoursWorked: nonNegNumStr.optional().default("0"),
  notes: z.string().trim().max(250).optional().default(""),
});

export const createShiftSchema = z.object({
  employeeId: z.string().uuid("Select an employee."),
  shiftDate: z.string().trim().min(8),
  shiftName: z.string().trim().min(1).max(60).default("Morning"),
  startTime: z.string().trim().min(1).max(12).default("09:00"),
  endTime: z.string().trim().min(1).max(12).default("18:00"),
  status: z.enum(["scheduled", "completed", "missed", "cancelled"]).default("scheduled"),
  notes: z.string().trim().max(250).optional().default(""),
});

export const updateShiftStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["scheduled", "completed", "missed", "cancelled"]),
});

export const createEmployeeTaskSchema = z.object({
  employeeId: z.string().uuid("Select an employee."),
  title: z.string().trim().min(2, "Task title required.").max(140),
  description: z.string().trim().max(400).optional().default(""),
  dueDate: z.string().trim().optional().nullable(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
});

export const updateEmployeeTaskStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
});

export const saveCompensationSchema = z.object({
  employeeId: z.string().uuid("Select an employee."),
  payBasis: z.enum(["monthly", "daily", "hourly"]).default("monthly"),
  baseSalary: nonNegNumStr.default("0"),
  hraAllowance: nonNegNumStr.default("0"),
  otherAllowances: nonNegNumStr.default("0"),
  defaultDeductions: nonNegNumStr.default("0"),
  bankName: z.string().trim().max(100).optional().default(""),
  bankAccountMasked: z.string().trim().max(40).optional().default(""),
  ifscCode: z.string().trim().max(20).optional().default(""),
  effectiveFrom: z.string().trim().min(8),
  notes: z.string().trim().max(300).optional().default(""),
});

export const generateSalaryRecordSchema = z.object({
  employeeId: z.string().uuid("Select an employee."),
  periodMonth: z.number().int().min(1).max(12),
  periodYear: z.number().int().min(2020).max(2100),
  daysWorked: nonNegNumStr.default("0"),
  standardDaysInMonth: z.number().int().min(1).max(31).default(30),
  hoursWorked: nonNegNumStr.optional().default("0"),
  overtimeBonus: nonNegNumStr.optional().default("0"),
  advancesDeducted: nonNegNumStr.optional().default("0"),
  otherDeductions: nonNegNumStr.optional().default("0"),
  notes: z.string().trim().max(300).optional().default(""),
});

export const updateSalaryStatusSchema = z.object({
  id: z.string().uuid(),
  paymentStatus: z.enum(["draft", "approved", "paid"]),
  paymentDate: z.string().trim().optional().nullable(),
  paymentMethod: z.enum(["bank_transfer", "upi", "cash", "cheque"]).optional().default("bank_transfer"),
  referenceNumber: z.string().trim().max(80).optional().default(""),
});
