import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, roundQty } from "@/lib/decimal";
import type {
  EmployeeAttendanceRow,
  EmployeeCompensationRow,
  EmployeeDetailData,
  EmployeeRow,
  EmployeeShiftRow,
  EmployeeTaskRow,
  SalaryRecordRow,
} from "./types";

export async function listEmployees(businessId: string): Promise<EmployeeRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("employees")
    .select(
      "id, employee_code, full_name, role_title, phone, email, emergency_contact, joining_date, employment_type, employment_status, notes"
    )
    .eq("business_id", businessId)
    .order("full_name", { ascending: true })
    .limit(200);

  return (data ?? []).map((e) => ({
    id: e.id,
    employeeCode: e.employee_code,
    fullName: e.full_name,
    roleTitle: e.role_title,
    phone: e.phone,
    email: e.email,
    emergencyContact: e.emergency_contact,
    joiningDate: e.joining_date,
    employmentType: e.employment_type as EmployeeRow["employmentType"],
    employmentStatus: e.employment_status as EmployeeRow["employmentStatus"],
    notes: e.notes,
  }));
}

export async function getEmployeeDetail(
  businessId: string,
  employeeId: string
): Promise<EmployeeDetailData | null> {
  const supabase = await createServerSupabaseClient();
  const { data: e } = await supabase
    .from("employees")
    .select(
      "id, employee_code, full_name, role_title, phone, email, emergency_contact, joining_date, employment_type, employment_status, notes"
    )
    .eq("business_id", businessId)
    .eq("id", employeeId)
    .maybeSingle();

  if (!e) return null;

  const [{ data: att }, { data: shifts }, { data: tasks }] = await Promise.all([
    supabase
      .from("employee_attendance")
      .select("id, employee_id, attendance_date, status, check_in_time, check_out_time, hours_worked, notes")
      .eq("business_id", businessId)
      .eq("employee_id", employeeId)
      .order("attendance_date", { ascending: false })
      .limit(31),
    supabase
      .from("employee_shifts")
      .select("id, employee_id, shift_date, shift_name, start_time, end_time, status, notes")
      .eq("business_id", businessId)
      .eq("employee_id", employeeId)
      .order("shift_date", { ascending: false })
      .limit(30),
    supabase
      .from("employee_tasks")
      .select("id, employee_id, title, description, due_date, priority, status")
      .eq("business_id", businessId)
      .eq("employee_id", employeeId)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return {
    id: e.id,
    employeeCode: e.employee_code,
    fullName: e.full_name,
    roleTitle: e.role_title,
    phone: e.phone,
    email: e.email,
    emergencyContact: e.emergency_contact,
    joiningDate: e.joining_date,
    employmentType: e.employment_type as EmployeeRow["employmentType"],
    employmentStatus: e.employment_status as EmployeeRow["employmentStatus"],
    notes: e.notes,
    attendance: (att ?? []).map((a) => ({
      id: a.id,
      employeeId: a.employee_id,
      employeeName: e.full_name,
      employeeCode: e.employee_code,
      attendanceDate: a.attendance_date,
      status: a.status as EmployeeAttendanceRow["status"],
      checkInTime: a.check_in_time,
      checkOutTime: a.check_out_time,
      hoursWorked: roundQty(a.hours_worked).toFixed(2),
      notes: a.notes,
    })),
    shifts: (shifts ?? []).map((s) => ({
      id: s.id,
      employeeId: s.employee_id,
      employeeName: e.full_name,
      employeeCode: e.employee_code,
      shiftDate: s.shift_date,
      shiftName: s.shift_name,
      startTime: s.start_time,
      endTime: s.end_time,
      status: s.status as EmployeeShiftRow["status"],
      notes: s.notes,
    })),
    tasks: (tasks ?? []).map((t) => ({
      id: t.id,
      employeeId: t.employee_id,
      employeeName: e.full_name,
      employeeCode: e.employee_code,
      title: t.title,
      description: t.description,
      dueDate: t.due_date,
      priority: t.priority as EmployeeTaskRow["priority"],
      status: t.status as EmployeeTaskRow["status"],
    })),
  };
}

export async function listEmployeeAttendance(
  businessId: string
): Promise<EmployeeAttendanceRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("employee_attendance")
    .select(
      "id, employee_id, attendance_date, status, check_in_time, check_out_time, hours_worked, notes, employees!employee_attendance_employee_id_fkey(full_name, employee_code)"
    )
    .eq("business_id", businessId)
    .order("attendance_date", { ascending: false })
    .limit(150);

  return (data ?? []).map((a) => {
    const emp = a.employees as { full_name: string; employee_code: string } | null;
    return {
      id: a.id,
      employeeId: a.employee_id,
      employeeName: emp?.full_name ?? "Employee",
      employeeCode: emp?.employee_code ?? "",
      attendanceDate: a.attendance_date,
      status: a.status as EmployeeAttendanceRow["status"],
      checkInTime: a.check_in_time,
      checkOutTime: a.check_out_time,
      hoursWorked: roundQty(a.hours_worked).toFixed(2),
      notes: a.notes,
    };
  });
}

export async function listEmployeeShifts(
  businessId: string
): Promise<EmployeeShiftRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("employee_shifts")
    .select(
      "id, employee_id, shift_date, shift_name, start_time, end_time, status, notes, employees!employee_shifts_employee_id_fkey(full_name, employee_code)"
    )
    .eq("business_id", businessId)
    .order("shift_date", { ascending: false })
    .limit(150);

  return (data ?? []).map((s) => {
    const emp = s.employees as { full_name: string; employee_code: string } | null;
    return {
      id: s.id,
      employeeId: s.employee_id,
      employeeName: emp?.full_name ?? "Employee",
      employeeCode: emp?.employee_code ?? "",
      shiftDate: s.shift_date,
      shiftName: s.shift_name,
      startTime: s.start_time,
      endTime: s.end_time,
      status: s.status as EmployeeShiftRow["status"],
      notes: s.notes,
    };
  });
}

export async function listEmployeeTasks(
  businessId: string
): Promise<EmployeeTaskRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("employee_tasks")
    .select(
      "id, employee_id, title, description, due_date, priority, status, employees!employee_tasks_employee_id_fkey(full_name, employee_code)"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(150);

  return (data ?? []).map((t) => {
    const emp = t.employees as { full_name: string; employee_code: string } | null;
    return {
      id: t.id,
      employeeId: t.employee_id,
      employeeName: emp?.full_name ?? "Employee",
      employeeCode: emp?.employee_code ?? "",
      title: t.title,
      description: t.description,
      dueDate: t.due_date,
      priority: t.priority as EmployeeTaskRow["priority"],
      status: t.status as EmployeeTaskRow["status"],
    };
  });
}

/**
 * Restricted payroll query: caller MUST verify employees.payroll_view.
 * PostgreSQL RLS independently enforces the same restriction.
 */
export async function listEmployeeCompensation(
  businessId: string
): Promise<EmployeeCompensationRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("employee_compensation")
    .select(
      "id, employee_id, pay_basis, base_salary, hra_allowance, other_allowances, default_deductions, bank_name, bank_account_masked, ifsc_code, effective_from, notes, employees!employee_compensation_employee_id_fkey(full_name, employee_code)"
    )
    .eq("business_id", businessId)
    .order("effective_from", { ascending: false })
    .limit(200);

  return (data ?? []).map((c) => {
    const emp = c.employees as { full_name: string; employee_code: string } | null;
    return {
      id: c.id,
      employeeId: c.employee_id,
      employeeName: emp?.full_name ?? "Employee",
      employeeCode: emp?.employee_code ?? "",
      payBasis: c.pay_basis as EmployeeCompensationRow["payBasis"],
      baseSalary: roundMoney(c.base_salary).toFixed(2),
      hraAllowance: roundMoney(c.hra_allowance).toFixed(2),
      otherAllowances: roundMoney(c.other_allowances).toFixed(2),
      defaultDeductions: roundMoney(c.default_deductions).toFixed(2),
      bankName: c.bank_name,
      bankAccountMasked: c.bank_account_masked,
      ifscCode: c.ifsc_code,
      effectiveFrom: c.effective_from,
      notes: c.notes,
    };
  });
}

/**
 * Restricted payroll query: caller MUST verify employees.payroll_view.
 * PostgreSQL RLS independently enforces the same restriction.
 */
export async function listSalaryRecords(
  businessId: string
): Promise<SalaryRecordRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("salary_records")
    .select(
      "id, employee_id, period_month, period_year, days_worked, gross_salary, overtime_bonus, advances_deducted, other_deductions, net_payable, payment_status, payment_date, payment_method, reference_number, notes, employees!salary_records_employee_id_fkey(full_name, employee_code)"
    )
    .eq("business_id", businessId)
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false })
    .limit(200);

  return (data ?? []).map((s) => {
    const emp = s.employees as { full_name: string; employee_code: string } | null;
    return {
      id: s.id,
      employeeId: s.employee_id,
      employeeName: emp?.full_name ?? "Employee",
      employeeCode: emp?.employee_code ?? "",
      periodMonth: s.period_month,
      periodYear: s.period_year,
      daysWorked: roundQty(s.days_worked).toFixed(2),
      grossSalary: roundMoney(s.gross_salary).toFixed(2),
      overtimeBonus: roundMoney(s.overtime_bonus).toFixed(2),
      advancesDeducted: roundMoney(s.advances_deducted).toFixed(2),
      otherDeductions: roundMoney(s.other_deductions).toFixed(2),
      netPayable: roundMoney(s.net_payable ?? 0).toFixed(2),
      paymentStatus: s.payment_status as SalaryRecordRow["paymentStatus"],
      paymentDate: s.payment_date,
      paymentMethod: s.payment_method,
      referenceNumber: s.reference_number,
      notes: s.notes,
    };
  });
}
