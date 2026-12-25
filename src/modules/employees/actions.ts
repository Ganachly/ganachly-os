"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import { calculateNetSalary } from "./payroll";
import {
  createEmployeeTaskSchema,
  createShiftSchema,
  generateSalaryRecordSchema,
  recordAttendanceSchema,
  saveCompensationSchema,
  saveEmployeeSchema,
  updateEmployeeTaskStatusSchema,
  updateSalaryStatusSchema,
  updateShiftStatusSchema,
} from "./schemas";

function revalidateEmployeePaths(employeeId?: string) {
  revalidatePath("/employees");
  revalidatePath("/employees/attendance");
  revalidatePath("/employees/shifts");
  revalidatePath("/employees/tasks");
  revalidatePath("/employees/payroll");
  if (employeeId) revalidatePath(`/employees/${employeeId}`);
}

export async function saveEmployeeAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.manage");
    const parsed = saveEmployeeSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review employee details." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;

    if (d.id) {
      const { error } = await supabase
        .from("employees")
        .update({
          employee_code: d.employeeCode.toUpperCase(),
          full_name: d.fullName,
          role_title: d.roleTitle,
          phone: d.phone,
          email: d.email,
          emergency_contact: d.emergencyContact,
          joining_date: d.joiningDate,
          employment_type: d.employmentType,
          employment_status: d.employmentStatus,
          notes: d.notes,
        })
        .eq("business_id", ctx.businessId)
        .eq("id", d.id);

      if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
      await recordAuditLog({
        businessId: ctx.businessId,
        actorUserId: ctx.userId,
        actorEmail: ctx.email,
        module: "employees",
        action: "update_employee",
        entityType: "employee",
        entityId: d.id,
        afterData: { code: d.employeeCode, status: d.employmentStatus },
      });
      revalidateEmployeePaths(d.id);
      return { ok: true, data: { id: d.id } };
    }

    const { data: loc } = await supabase
      .from("locations")
      .select("id")
      .eq("business_id", ctx.businessId)
      .eq("is_default", true)
      .limit(1)
      .maybeSingle();

    const { data, error } = await supabase
      .from("employees")
      .insert({
        business_id: ctx.businessId,
        default_location_id: loc?.id ?? null,
        employee_code: d.employeeCode.toUpperCase(),
        full_name: d.fullName,
        role_title: d.roleTitle,
        phone: d.phone,
        email: d.email,
        emergency_contact: d.emergencyContact,
        joining_date: d.joiningDate,
        employment_type: d.employmentType,
        employment_status: d.employmentStatus,
        notes: d.notes,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to add employee." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "employees",
      action: "create_employee",
      entityType: "employee",
      entityId: data.id,
      afterData: { code: d.employeeCode, name: d.fullName },
    });
    revalidateEmployeePaths(data.id);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordAttendanceAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.manage");
    const parsed = recordAttendanceSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review attendance fields." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const { data, error } = await supabase
      .from("employee_attendance")
      .upsert(
        {
          business_id: ctx.businessId,
          employee_id: d.employeeId,
          attendance_date: d.attendanceDate,
          status: d.status,
          check_in_time: d.checkInTime,
          check_out_time: d.checkOutTime,
          hours_worked: Number(d.hoursWorked || 0),
          notes: d.notes,
          recorded_by: ctx.userId,
        },
        { onConflict: "business_id,employee_id,attendance_date" }
      )
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to record attendance." } };
    }
    revalidateEmployeePaths(d.employeeId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createShiftAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.manage");
    const parsed = createShiftSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review shift details." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const { data, error } = await supabase
      .from("employee_shifts")
      .insert({
        business_id: ctx.businessId,
        employee_id: d.employeeId,
        shift_date: d.shiftDate,
        shift_name: d.shiftName,
        start_time: d.startTime,
        end_time: d.endTime,
        status: d.status,
        notes: d.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to schedule shift." } };
    }
    revalidateEmployeePaths(d.employeeId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateShiftStatusAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.manage");
    const parsed = updateShiftStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid shift status." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("employee_shifts")
      .update({ status: parsed.data.status })
      .eq("business_id", ctx.businessId)
      .eq("id", parsed.data.id);

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
    revalidateEmployeePaths();
    return { ok: true, data: { id: parsed.data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createEmployeeTaskAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.manage");
    const parsed = createEmployeeTaskSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review task details." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const { data, error } = await supabase
      .from("employee_tasks")
      .insert({
        business_id: ctx.businessId,
        employee_id: d.employeeId,
        title: d.title,
        description: d.description,
        due_date: d.dueDate || null,
        priority: d.priority,
        status: "pending",
        assigned_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to create task." } };
    }
    revalidateEmployeePaths(d.employeeId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateEmployeeTaskStatusAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.manage");
    const parsed = updateEmployeeTaskStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid task status." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("employee_tasks")
      .update({
        status: parsed.data.status,
        completed_at: parsed.data.status === "completed" ? new Date().toISOString() : null,
      })
      .eq("business_id", ctx.businessId)
      .eq("id", parsed.data.id);

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
    revalidateEmployeePaths();
    return { ok: true, data: { id: parsed.data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function saveCompensationAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.payroll_view");
    const parsed = saveCompensationSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review compensation fields." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const { data, error } = await supabase
      .from("employee_compensation")
      .upsert(
        {
          business_id: ctx.businessId,
          employee_id: d.employeeId,
          pay_basis: d.payBasis,
          base_salary: Number(d.baseSalary),
          hra_allowance: Number(d.hraAllowance),
          other_allowances: Number(d.otherAllowances),
          default_deductions: Number(d.defaultDeductions),
          bank_name: d.bankName,
          bank_account_masked: d.bankAccountMasked,
          ifsc_code: d.ifscCode.toUpperCase(),
          effective_from: d.effectiveFrom,
          notes: d.notes,
          updated_by: ctx.userId,
        },
        { onConflict: "employee_id" }
      )
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to save compensation." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "employees",
      action: "save_compensation",
      entityType: "employee_compensation",
      entityId: data.id,
      severity: "warning",
      afterData: { employeeId: d.employeeId, payBasis: d.payBasis },
    });

    revalidateEmployeePaths(d.employeeId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function generateSalaryRecordAction(
  input: unknown
): Promise<ActionResult<{ id: string; netPayable: string }>> {
  try {
    const ctx = await requirePermission("employees.payroll_view");
    const parsed = generateSalaryRecordSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review salary period and numbers." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const { data: comp } = await supabase
      .from("employee_compensation")
      .select("pay_basis, base_salary, hra_allowance, other_allowances, default_deductions")
      .eq("business_id", ctx.businessId)
      .eq("employee_id", d.employeeId)
      .maybeSingle();

    if (!comp) {
      return {
        ok: false,
        error: { code: "NOT_FOUND", message: "Configure salary structure for this employee first." },
      };
    }

    const calc = calculateNetSalary({
      payBasis: comp.pay_basis as "monthly" | "daily" | "hourly",
      baseSalary: comp.base_salary,
      hraAllowance: comp.hra_allowance,
      otherAllowances: comp.other_allowances,
      defaultDeductions: comp.default_deductions,
      daysWorked: d.daysWorked,
      standardDaysInMonth: d.standardDaysInMonth,
      hoursWorked: d.hoursWorked,
      overtimeBonus: d.overtimeBonus,
      advancesDeducted: d.advancesDeducted,
      otherDeductions: d.otherDeductions,
    });

    const { data, error } = await supabase
      .from("salary_records")
      .insert({
        business_id: ctx.businessId,
        employee_id: d.employeeId,
        period_month: d.periodMonth,
        period_year: d.periodYear,
        days_worked: Number(d.daysWorked),
        gross_salary: Number(calc.grossSalary),
        overtime_bonus: Number(calc.overtimeBonus),
        advances_deducted: Number(calc.advancesDeducted),
        other_deductions: Number(calc.totalOtherDeductions),
        payment_status: "draft",
        notes: d.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: error?.message ?? "Salary record already exists or failed." },
      };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "employees",
      action: "generate_salary_record",
      entityType: "salary_record",
      entityId: data.id,
      severity: "warning",
      afterData: {
        employeeId: d.employeeId,
        period: `${d.periodYear}-${String(d.periodMonth).padStart(2, "0")}`,
        netPayable: calc.netPayable,
      },
    });

    revalidateEmployeePaths(d.employeeId);
    return { ok: true, data: { id: data.id, netPayable: calc.netPayable } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateSalaryStatusAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("employees.payroll_view");
    const parsed = updateSalaryStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid salary status update." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const { error } = await supabase
      .from("salary_records")
      .update({
        payment_status: d.paymentStatus,
        payment_date: d.paymentDate || null,
        payment_method: d.paymentMethod,
        reference_number: d.referenceNumber,
      })
      .eq("business_id", ctx.businessId)
      .eq("id", d.id);

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "employees",
      action: "update_salary_status",
      entityType: "salary_record",
      entityId: d.id,
      severity: "warning",
      afterData: { paymentStatus: d.paymentStatus },
    });

    revalidateEmployeePaths();
    return { ok: true, data: { id: d.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
