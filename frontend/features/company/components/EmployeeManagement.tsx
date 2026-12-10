"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Pencil, Power, Plus, Search, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import AuditLogModal from "./AuditLogModal";
import StatusConfirmModal from "@/components/feedback/StatusConfirmModal";
import { useSnackbar } from "@/components/feedback/SnackbarProvider";
import { useCompany } from "@/features/company/context/CompanyContext";
import { getShifts, type Shift } from "../services/shiftService";
import {
  getOrganizationConfiguration,
  type OrganizationConfiguration,
} from "@/features/company/services/organizationService";

import {
  createEmployee,
  getEmployees,
  updateEmployee,
  type Employee,
  type EmployeePayload,
  type EmployeeFieldDefinition,
  getEmployeeFieldDefinitions,
  getEmployee,
  uploadEmployeeProfilePhoto,
  EmployeeUploadTarget,
  uploadEmployeeAttachment,
} from "@/features/company/services/employeeService";

import {
  getEntityAuditLogs,
  type AuditLog,
} from "@/features/company/services/auditLogService";

import PersonalDetailsSection from "./employees/employee-form/PersonalDetailsSection";
import EmploymentDetailsSection from "./employees/employee-form/EmploymentDetailsSection";
import JobDetailsSection from "./employees/employee-form/JobDetailsSection";
import type { EmployeeForm } from "./employees/employee-form/employeeForm.types";

import { getDepartments } from "../services/departmentService";
import { getDesignations } from "../services/designationService";
import { getTeams } from "../services/teamService";
import { getBranches } from "../services/branchService";
import { getSites } from "../services/siteService";
import { getPosts } from "../services/postService";
import { getEmploymentTypes } from "../services/employmentService";
import AddressSection from "./employees/employee-form/AddressSection";
import EmergencyContactSection from "./employees/employee-form/EmergencyContactSection";
import QualificationsAdditionalSection from "./employees/employee-form/QualificationsAdditionalSection";
import EmployeeDocumentsSection from "./employees/employee-form/EmployeeDocumentsSection";
import AdditionalInformationSection from "./employees/employee-form/AdditionalInformationSection";

type Props = {
  companyId: number | null;
};

type AssignmentOption = {
  id: number;
  name: string;
};

const EMPTY_FORM: EmployeeForm = {
  first_name: "",
  middle_name: "",
  last_name: "",
  display_name: "",
  employee_code: "",
  personal_email: "",
  work_email: "",
  phone: "",
  alternate_phone: "",
  date_of_birth: "",
  gender: "",
  joining_date: "",
  probation_end_date: "",
  confirmation_date: "",
  employment_end_date: "",
  employment_status: "DRAFT",
  scheduling_type: "ROSTER_BASED",
  default_shift_id: "",
  is_active: true,

  preferred_name: "",
  marital_status: "",
  nationality: "",
  blood_group: "",

  pan_number: "",
  aadhaar_number: "",
  passport_number: "",
  passport_expiry: "",
  driving_license_number: "",
  driving_license_expiry: "",
  work_permit_number: "",
  work_permit_expiry: "",
  national_id: "",

  height_cm: "",
  weight_kg: "",

  notes: "",
  department_id: "",
  designation_id: "",
  team_id: "",
  branch_id: "",
  site_id: "",
  employment_type_id: "",
  manager_id: "",
  post_id: "",
  office_location_id: "",
  addresses: [],
  emergency_contacts: [],
  qualifications: [],
  experiences: [],
  certifications: [],
  documents: [],
  weekly_schedule_pattern: JSON.stringify({
    Monday: "WORKING",
    Tuesday: "WORKING",
    Wednesday: "WORKING",
    Thursday: "WORKING",
    Friday: "WORKING",
    "1st Saturday": "WORKING",
    "2nd Saturday": "OFF",
    "3rd Saturday": "OFF",
    "4th Saturday": "OFF",
    "5th Saturday": "OFF",
    Sunday: "OFF",
  }),

  profile_photo: null,
  custom_fields: {},
};

const STATUSES = [
  "DRAFT",
  "ACTIVE",
  "ON_PROBATION",
  "CONFIRMED",
  "ON_NOTICE",
  "RESIGNED",
  "TERMINATED",
  "INACTIVE",
];

const EMPLOYEE_FORM_STEPS = [
  {
    title: "Personal Information",
    description: "Basic identity, addresses, and emergency contacts",
  },
  {
    title: "Organization & Job Assignment",
    description: "Department, designation, locations, and reporting",
  },
  {
    title: "Employment & Work Schedule",
    description: "Employment dates, status, shift, and attendance settings",
  },
  {
    title: "Qualifications & Experience",
    description: "Education, previous experience, and certifications",
  },
  {
    title: "Additional Information",
    description: "Company custom fields and employee notes",
  },
  {
    title: "Employee Documents",
    description: "Upload and manage employee documents",
  },
] as const;

function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

function toForm(employee: Employee): EmployeeForm {
  return {
    first_name: employee.first_name ?? "",
    profile_photo: null,
    middle_name: employee.middle_name ?? "",
    last_name: employee.last_name ?? "",
    display_name: employee.display_name ?? "",
    preferred_name: employee.preferred_name ?? "",
    employee_code: employee.employee_code ?? "",

    personal_email: employee.personal_email ?? "",
    work_email: employee.work_email ?? "",
    phone: employee.phone ?? "",
    alternate_phone: employee.alternate_phone ?? "",

    date_of_birth: toDateInput(employee.date_of_birth),
    gender: employee.gender ?? "",
    marital_status: employee.marital_status ?? "",
    nationality: employee.nationality ?? "",
    blood_group: employee.blood_group ?? "",

    pan_number: employee.pan_number ?? "",
    aadhaar_number: employee.aadhaar_number ?? "",
    passport_number: employee.passport_number ?? "",
    passport_expiry: toDateInput(employee.passport_expiry),
    driving_license_number: employee.driving_license_number ?? "",
    driving_license_expiry: toDateInput(employee.driving_license_expiry),
    work_permit_number: employee.work_permit_number ?? "",
    work_permit_expiry: toDateInput(employee.work_permit_expiry),
    national_id: employee.national_id ?? "",

    joining_date: toDateInput(employee.joining_date),
    probation_end_date: toDateInput(employee.probation_end_date),
    confirmation_date: toDateInput(employee.confirmation_date),
    employment_end_date: toDateInput(employee.employment_end_date),

    employment_status: employee.employment_status ?? "DRAFT",
    scheduling_type: employee.scheduling_type ?? "ROSTER_BASED",
    default_shift_id:
      employee.default_shift_id == null
        ? ""
        : String(employee.default_shift_id),

    is_active: employee.is_active,

    height_cm: employee.height_cm == null ? "" : String(employee.height_cm),
    weight_kg: employee.weight_kg == null ? "" : String(employee.weight_kg),

    notes: employee.notes ?? "",
    custom_fields: employee.custom_fields ?? {},

    department_id:
      employee.department_id == null ? "" : String(employee.department_id),
    designation_id:
      employee.designation_id == null ? "" : String(employee.designation_id),
    team_id: employee.team_id == null ? "" : String(employee.team_id),
    branch_id: employee.branch_id == null ? "" : String(employee.branch_id),
    site_id: employee.site_id == null ? "" : String(employee.site_id),
    employment_type_id:
      employee.employment_type_id == null
        ? ""
        : String(employee.employment_type_id),
    manager_id: employee.manager_id == null ? "" : String(employee.manager_id),
    post_id: employee.post_id == null ? "" : String(employee.post_id),
    office_location_id:
      employee.office_location_id == null
        ? ""
        : String(employee.office_location_id),

    // Addresses
    addresses: (employee.addresses ?? []).map((address) => ({
      id: address.id,
      address_type: address.address_type ?? "PERMANENT",
      address_line_1: address.address_line_1 ?? "",
      address_line_2: address.address_line_2 ?? "",
      city: address.city ?? "",
      state: address.state ?? "",
      country: address.country ?? "India",
      postal_code: address.postal_code ?? "",
      is_primary: address.is_primary ?? false,
      effective_from: toDateInput(address.effective_from),
      effective_to: toDateInput(address.effective_to),
      is_active: address.is_active ?? true,
    })),

    // Emergency Contacts
    emergency_contacts: (employee.emergency_contacts ?? []).map((contact) => ({
      id: contact.id,
      name: contact.name ?? "",
      relationship: contact.relationship ?? "",
      phone: contact.phone ?? "",
      alternate_phone: contact.alternate_phone ?? "",
      email: contact.email ?? "",
      priority: contact.priority ?? 1,
      is_primary: contact.is_primary ?? false,
      effective_from: toDateInput(contact.effective_from),
      effective_to: toDateInput(contact.effective_to),
      is_active: contact.is_active ?? true,
    })),

    // Qualifications
    qualifications: (employee.qualifications ?? []).map((item) => ({
      id: item.id,
      qualification: item.qualification ?? "",
      specialization: item.specialization ?? "",
      institution: item.institution ?? "",
      university: item.university ?? "",
      start_date: toDateInput(item.start_date),
      completion_date: toDateInput(item.completion_date),
      grade: item.grade ?? "",
      percentage: item.percentage ?? "",
      description: item.description ?? "",
      file: null,
      file_url: item.file_url ?? null,
      file_name: item.file_name ?? null,
      file_size: item.file_size ?? null,
    })),

    // Previous Employment
    experiences: (employee.experiences ?? []).map((item) => ({
      id: item.id,
      company_name: item.company_name ?? "",
      job_title: item.job_title ?? "",
      employment_type: item.employment_type ?? "",
      location: item.location ?? "",
      start_date: toDateInput(item.start_date),
      end_date: toDateInput(item.end_date),
      is_current: item.is_current ?? false,
      description: item.description ?? "",
    })),

    // Certifications
    certifications: (employee.certifications ?? []).map((item) => ({
      id: item.id,
      certification_name: item.certification_name ?? "",
      issuing_organization: item.issuing_organization ?? "",
      credential_id: item.credential_id ?? "",
      credential_url: item.credential_url ?? "",
      issue_date: toDateInput(item.issue_date),
      expiry_date: toDateInput(item.expiry_date),
      does_not_expire: item.does_not_expire ?? false,
      description: item.description ?? "",
      file: null,
      file_url: item.file_url ?? null,
      file_name: item.file_name ?? null,
      file_size: item.file_size ?? null,
    })),

    // Employee Documents
    documents: (employee.documents ?? []).map((item) => ({
      id: item.id,
      document_name: item.document_name ?? "",
      document_type: item.document_type ?? "",
      document_number: item.document_number ?? "",
      issue_date: toDateInput(item.issue_date),
      expiry_date: toDateInput(item.expiry_date),
      description: item.description ?? "",
      file: null,
      file_url: item.file_url ?? null,
      file_name: item.file_name ?? null,
      file_size: item.file_size ?? null,
    })),

    weekly_schedule_pattern: JSON.stringify(
      employee.weekly_schedule_pattern ?? {
        Monday: "WORKING",
        Tuesday: "WORKING",
        Wednesday: "WORKING",
        Thursday: "WORKING",
        Friday: "WORKING",
        "1st Saturday": "WORKING",
        "2nd Saturday": "OFF",
        "3rd Saturday": "OFF",
        "4th Saturday": "OFF",
        "5th Saturday": "OFF",
        Sunday: "OFF",
      },
    ),
  };
}

function removeFileFromItem<T extends { file: File | null }>(
  item: T,
): Omit<T, "file"> {
  const data = { ...item };
  delete (data as Partial<T>).file;
  return data;
}

function toPayload(
  form: EmployeeForm,
  preserveExistingSensitiveValues = false,
): EmployeePayload {
  let weeklySchedulePattern: Record<string, "WORKING" | "OFF"> | null = null;

  if (form.scheduling_type === "FIXED") {
    try {
      const parsed = JSON.parse(form.weekly_schedule_pattern);

      if (
        parsed === null ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        throw new Error("Invalid weekly schedule format.");
      }

      weeklySchedulePattern = parsed;
    } catch {
      throw new Error("Please enter a valid weekly schedule pattern.");
    }
  }

  const payload: EmployeePayload = {
    first_name: form.first_name.trim(),
    middle_name: form.middle_name.trim() || null,
    last_name: form.last_name.trim() || null,
    display_name: form.display_name.trim() || null,
    preferred_name: form.preferred_name.trim() || null,

    employee_code: form.employee_code.trim() || null,

    personal_email: form.personal_email.trim() || null,
    work_email: form.work_email.trim() || null,
    phone: form.phone.trim() || null,
    alternate_phone: form.alternate_phone.trim() || null,

    date_of_birth: form.date_of_birth || null,
    gender: form.gender || null,
    marital_status: form.marital_status || null,
    nationality: form.nationality.trim() || null,
    blood_group: form.blood_group || null,

    pan_number: form.pan_number.trim() || null,
    aadhaar_number: form.aadhaar_number.trim() || null,
    passport_number: form.passport_number.trim() || null,
    passport_expiry: form.passport_expiry || null,
    driving_license_number: form.driving_license_number.trim() || null,
    driving_license_expiry: form.driving_license_expiry || null,
    work_permit_number: form.work_permit_number.trim() || null,
    work_permit_expiry: form.work_permit_expiry || null,
    national_id: form.national_id.trim() || null,

    joining_date: form.joining_date || null,
    probation_end_date: form.probation_end_date || null,
    confirmation_date: form.confirmation_date || null,
    employment_end_date: form.employment_end_date || null,

    employment_status: form.employment_status,
    scheduling_type: form.scheduling_type ?? "ROSTER_BASED",

    default_shift_id:
      form.scheduling_type === "FIXED" && form.default_shift_id
        ? Number(form.default_shift_id)
        : null,

    weekly_schedule_pattern: weeklySchedulePattern,
    is_active: form.is_active,

    height_cm:
      form.height_cm.trim() !== "" && Number.isFinite(Number(form.height_cm))
        ? Number(form.height_cm)
        : null,

    weight_kg:
      form.weight_kg.trim() !== "" && Number.isFinite(Number(form.weight_kg))
        ? Number(form.weight_kg)
        : null,

    notes: form.notes.trim() || null,
    custom_fields: form.custom_fields ?? {},

    department_id: form.department_id ? Number(form.department_id) : null,
    designation_id: form.designation_id ? Number(form.designation_id) : null,
    team_id: form.team_id ? Number(form.team_id) : null,
    branch_id: form.branch_id ? Number(form.branch_id) : null,
    site_id: form.site_id ? Number(form.site_id) : null,

    employment_type_id: form.employment_type_id
      ? Number(form.employment_type_id)
      : null,

    manager_id: form.manager_id ? Number(form.manager_id) : null,
    post_id: form.post_id ? Number(form.post_id) : null,

    office_location_id: form.office_location_id
      ? Number(form.office_location_id)
      : null,

    addresses: form.addresses,
    emergency_contacts: form.emergency_contacts,

    qualifications: form.qualifications.map((item) => ({
      ...removeFileFromItem(item),
      client_ref: crypto.randomUUID(),
    })),

    certifications: form.certifications.map((item) => ({
      ...removeFileFromItem(item),
      client_ref: crypto.randomUUID(),
    })),

    documents: form.documents.map((item) => ({
      ...removeFileFromItem(item),
      client_ref: crypto.randomUUID(),
    })),
    experiences: form.experiences,
  };
  // During editing, don't overwrite saved identity numbers
  // when the user leaves their inputs empty.
  if (preserveExistingSensitiveValues) {
    if (!payload.pan_number) delete payload.pan_number;
    if (!payload.aadhaar_number) delete payload.aadhaar_number;
    if (!payload.passport_number) delete payload.passport_number;
    if (!payload.driving_license_number) delete payload.driving_license_number;
    if (!payload.work_permit_number) delete payload.work_permit_number;
    if (!payload.national_id) delete payload.national_id;
  }

  return payload;
}

function toUpdatePayload(payload: EmployeePayload): EmployeePayload {
  const result = { ...payload };
  delete result.employee_code;
  return result;
}

function employeeName(employee: Employee) {
  return (
    employee.display_name ||
    [employee.first_name, employee.middle_name, employee.last_name]
      .filter(Boolean)
      .join(" ")
  );
}

function prettyStatus(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function EmployeeManagement({ companyId }: Props) {
  const { showSuccess, showError } = useSnackbar();
  const { currentCompany } = useCompany();
  const router = useRouter();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [statusEmployee, setStatusEmployee] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeeForm>(EMPTY_FORM);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditEntityName, setAuditEntityName] = useState("");
  const [activeFormStep, setActiveFormStep] = useState(0);
  const searchParams = useSearchParams();
  const action = searchParams.get("action");
  const [shifts, setShifts] = useState<Shift[]>([]);

  const [customFieldDefinitions, setCustomFieldDefinitions] = useState<
    EmployeeFieldDefinition[]
  >([]);
  const [customFieldsLoading, setCustomFieldsLoading] = useState(false);

  const [organizationConfiguration, setOrganizationConfiguration] =
    useState<OrganizationConfiguration | null>(null);
  const [
    organizationConfigurationLoading,
    setOrganizationConfigurationLoading,
  ] = useState(false);
  const [organizationConfigurationError, setOrganizationConfigurationError] =
    useState<string | null>(null);

  const [departments, setDepartments] = useState<AssignmentOption[]>([]);
  const [designations, setDesignations] = useState<AssignmentOption[]>([]);
  const [teams, setTeams] = useState<AssignmentOption[]>([]);
  const [branches, setBranches] = useState<AssignmentOption[]>([]);
  const [sites, setSites] = useState<AssignmentOption[]>([]);
  const [posts, setPosts] = useState<AssignmentOption[]>([]);
  const [employmentTypes, setEmploymentTypes] = useState<AssignmentOption[]>(
    [],
  );
  const [managers] = useState<AssignmentOption[]>([]);

  const configurationReady =
    organizationConfiguration !== null &&
    organizationConfiguration.company_id === companyId &&
    !organizationConfigurationLoading;

  const showDepartments =
    organizationConfiguration?.departments_enabled === true;
  const showDesignations =
    organizationConfiguration?.designations_enabled === true;
  const showTeams = organizationConfiguration?.teams_enabled === true;
  const showBranches = organizationConfiguration?.branches_enabled === true;
  const showSites = organizationConfiguration?.sites_enabled === true;
  const showPosts = organizationConfiguration?.posts_enabled === true;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    if (companyId === null) {
      return () => {
        cancelled = true;
      };
    }
    const employeeCompanyId = companyId;
    async function loadEmployees() {
      setLoading(true);

      try {
        const result = await getEmployees(employeeCompanyId, {
          page,
          page_size: pageSize,
          search,
          ...(statusFilter ? { employment_status: statusFilter } : {}),
          ...(activeFilter !== ""
            ? { is_active: activeFilter === "true" }
            : {}),
        });

        if (cancelled) return;

        setEmployees(result.employees);
        setTotal(result.total);
        setTotalPages(result.total_pages);
        setError(null);
      } catch (err) {
        if (cancelled) return;

        const message =
          err instanceof Error ? err.message : "Unable to load employees.";

        setError(message);
        showError(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadEmployees();

    return () => {
      cancelled = true;
    };
  }, [
    companyId,
    page,
    pageSize,
    search,
    statusFilter,
    activeFilter,
    refreshKey,
    showError,
  ]);

  useEffect(() => {
    let cancelled = false;

    async function loadCustomFieldDefinitions() {
      if (!companyId) {
        setCustomFieldDefinitions([]);
        setCustomFieldsLoading(false);
        return;
      }

      setCustomFieldsLoading(true);

      try {
        const definitions = await getEmployeeFieldDefinitions(companyId);

        if (!cancelled) {
          setCustomFieldDefinitions(
            definitions
              .filter((field) => field.is_active)
              .sort(
                (a, b) =>
                  a.display_order - b.display_order ||
                  a.label.localeCompare(b.label),
              ),
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load employee field definitions:", err);
        }
      } finally {
        if (!cancelled) setCustomFieldsLoading(false);
      }
    }

    void loadCustomFieldDefinitions();

    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const refreshCustomFieldDefinitions = async () => {
    if (!companyId) {
      setCustomFieldDefinitions([]);
      return;
    }

    setCustomFieldsLoading(true);

    try {
      const definitions = await getEmployeeFieldDefinitions(companyId);

      setCustomFieldDefinitions(
        definitions
          .filter((field) => field.is_active)
          .sort(
            (a, b) =>
              a.display_order - b.display_order ||
              a.label.localeCompare(b.label),
          ),
      );
    } catch (err) {
      console.error("Failed to refresh employee field definitions:", err);
    } finally {
      setCustomFieldsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    if (companyId === null || currentCompany?.id !== companyId) {
      return () => {
        cancelled = true;
      };
    }

    const activeCompanyId = companyId;

    async function loadShifts() {
      try {
        const result = await getShifts(activeCompanyId, {
          page: 1,
          page_size: 100,
          is_active: true,
        });

        if (!cancelled) {
          setShifts(result.shifts);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load shifts:", err);
        }
      }
    }

    void loadShifts();

    return () => {
      cancelled = true;
    };
  }, [companyId, currentCompany?.id]);

  useEffect(() => {
    let cancelled = false;

    if (companyId === null) {
      return () => {
        cancelled = true;
      };
    }
    const activeCompanyId = companyId;
    async function loadOrganizationConfiguration() {
      setOrganizationConfigurationLoading(true);

      try {
        const configuration =
          await getOrganizationConfiguration(activeCompanyId);

        if (!cancelled) {
          setOrganizationConfiguration(configuration);
          setOrganizationConfigurationError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setOrganizationConfiguration(null);
          setOrganizationConfigurationError(
            err instanceof Error
              ? err.message
              : "Unable to load organization configuration.",
          );
        }
      } finally {
        if (!cancelled) {
          setOrganizationConfigurationLoading(false);
        }
      }
    }

    void loadOrganizationConfiguration();

    return () => {
      cancelled = true;
    };
  }, [companyId]);

  useEffect(() => {
    let cancelled = false;

    if (companyId === null || currentCompany?.id !== companyId) {
      return () => {
        cancelled = true;
      };
    }
    const assignmentCompanyId = companyId;

    async function loadAssignmentOptions() {
      try {
        const results = await Promise.allSettled([
          getDepartments(assignmentCompanyId),
          getDesignations(assignmentCompanyId),
          getTeams(assignmentCompanyId),
          getBranches(assignmentCompanyId),
          getSites(assignmentCompanyId),
          getPosts(assignmentCompanyId),
          getEmploymentTypes(assignmentCompanyId),
        ]);

        if (cancelled) return;

        const [
          departmentResult,
          designationResult,
          teamResult,
          branchResult,
          siteResult,
          postResult,
          employmentTypeResult,
        ] = results;

        if (departmentResult.status === "fulfilled") {
          setDepartments(departmentResult.value.departments);
        }

        if (designationResult.status === "fulfilled") {
          setDesignations(designationResult.value.designations);
        }

        if (teamResult.status === "fulfilled") {
          setTeams(teamResult.value.teams);
        }

        if (branchResult.status === "fulfilled") {
          setBranches(branchResult.value.branches);
        }

        if (siteResult.status === "fulfilled") {
          setSites(siteResult.value.sites);
        }

        if (postResult.status === "fulfilled") {
          setPosts(postResult.value.posts);
        }

        if (employmentTypeResult.status === "fulfilled") {
          setEmploymentTypes(employmentTypeResult.value);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load employee assignment options:", err);
        }
      }
    }

    void loadAssignmentOptions();

    return () => {
      cancelled = true;
    };
  }, [companyId, currentCompany?.id]);

  const openCreateModal = useCallback(() => {
    if (!configurationReady) return;

    setEditingEmployee(null);
    setForm(EMPTY_FORM);
    setActiveFormStep(0);
    setError(null);
    setShowModal(true);
  }, [configurationReady]);
  useEffect(() => {
    if (action !== "create" || !configurationReady) return;

    const timeoutId = setTimeout(() => {
      openCreateModal();
      router.replace("/employees");
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [action, configurationReady, openCreateModal, router]);

  async function openEditModal(employee: Employee) {
    if (!configurationReady) {
      setError(
        organizationConfigurationError ??
          "Organization configuration is still loading. Please try again.",
      );
      return;
    }

    try {
      setError(null);

      const fullEmployee = await getEmployee(companyId, employee.id);

      setEditingEmployee(fullEmployee);
      setForm(toForm(fullEmployee));
      setActiveFormStep(0);
      setShowModal(true);
    } catch (error) {
      console.error("Failed to load employee details:", error);
      setError("Unable to load employee details. Please try again.");
    }
  }

  function closeModal() {
    if (saving) return;
    setShowModal(false);
    setEditingEmployee(null);
    setForm(EMPTY_FORM);
    setActiveFormStep(0);
    setError(null);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (activeFormStep !== EMPLOYEE_FORM_STEPS.length - 1) {
      console.warn("Blocked employee submission before the final step.");
      return;
    }

    if (companyId === null) return;

    if (!configurationReady || !organizationConfiguration) {
      setError(
        organizationConfigurationError ??
          "Organization configuration is unavailable. Please try again.",
      );
      return;
    }

    if (!form.first_name.trim()) {
      setError("First name is required.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = toPayload(form, Boolean(editingEmployee));

      // Never submit assignments for disabled organization features.
      if (!organizationConfiguration.departments_enabled) {
        payload.department_id = null;
      }

      if (!organizationConfiguration.designations_enabled) {
        payload.designation_id = null;
      }

      if (!organizationConfiguration.teams_enabled) {
        payload.team_id = null;
      }

      if (!organizationConfiguration.branches_enabled) {
        payload.branch_id = null;
      }

      if (!organizationConfiguration.sites_enabled) {
        payload.site_id = null;
      }

      if (!organizationConfiguration.posts_enabled) {
        payload.post_id = null;
      }

      // 1. Save employee and child records first.
      const savedEmployee = editingEmployee
        ? await updateEmployee(
            companyId,
            editingEmployee.id,
            toUpdatePayload(payload),
          )
        : await createEmployee(companyId, payload);

      // 2. Upload the profile photo if a new one was selected.
      if (form.profile_photo) {
        await uploadEmployeeProfilePhoto(
          companyId,
          savedEmployee.id,
          form.profile_photo,
        );
      }

      // 3. Upload files using the returned child-record IDs.
      const uploadFiles = async (
        attachmentType: "qualification" | "certification" | "document",
        files: Array<{
          client_ref?: string;
          file: File | null;
        }>,
        targets: EmployeeUploadTarget[] | undefined,
      ) => {
        if (!files.some((item) => item.file)) return;

        const targetByRef = new Map(
          (targets ?? [])
            .filter(
              (
                target,
              ): target is EmployeeUploadTarget & {
                client_ref: string;
              } => Boolean(target.client_ref),
            )
            .map((target) => [target.client_ref, target.id]),
        );

        for (const item of files) {
          if (!item.file) continue;

          const recordId = item.client_ref
            ? targetByRef.get(item.client_ref)
            : undefined;

          if (!recordId) {
            throw new Error(
              `Could not identify the saved ${attachmentType} record for its attachment.`,
            );
          }

          try {
            await uploadEmployeeAttachment(
              companyId,
              savedEmployee.id,
              attachmentType,
              recordId,
              item.file,
            );
          } catch {
            throw new Error(
              `Employee was saved, but uploading a ${attachmentType} attachment failed. Please reopen the employee and retry the attachment.`,
            );
          }
        }
      };

      await uploadFiles(
        "qualification",
        form.qualifications.map((item, index) => ({
          client_ref: payload.qualifications?.[index]?.client_ref,
          file: item.file,
        })),
        savedEmployee.upload_targets?.qualifications,
      );

      await uploadFiles(
        "certification",
        form.certifications.map((item, index) => ({
          client_ref: payload.certifications?.[index]?.client_ref,
          file: item.file,
        })),
        savedEmployee.upload_targets?.certifications,
      );

      await uploadFiles(
        "document",
        form.documents.map((item, index) => ({
          client_ref: payload.documents?.[index]?.client_ref,
          file: item.file,
        })),
        savedEmployee.upload_targets?.documents,
      );

      // 4. All uploads completed successfully.
      if (editingEmployee) {
        showSuccess("Employee updated successfully.");
      } else {
        setPage(1);
        showSuccess("Employee created successfully.");
      }

      setShowModal(false);
      setEditingEmployee(null);
      setForm(EMPTY_FORM);
      setActiveFormStep(0);
      setRefreshKey((current) => current + 1);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to save employee.";

      setError(message);
      showError(message);
    } finally {
      setSaving(false);
    }
  }

  function validateFormStep(step: number): boolean {
    // if (step === 0) {
    //   if (!form.first_name.trim()) {
    //     setError("First name is required before continuing.");
    //     return false;
    //   }

    //   if (form.personal_email.trim()) {
    //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    //     if (!emailRegex.test(form.personal_email.trim())) {
    //       setError("Please enter a valid personal email address.");
    //       return false;
    //     }
    //   }

    //   if (form.date_of_birth) {
    //     const today = new Date();

    //     const todayString = [
    //       today.getFullYear(),
    //       String(today.getMonth() + 1).padStart(2, "0"),
    //       String(today.getDate()).padStart(2, "0"),
    //     ].join("-");

    //     if (form.date_of_birth > todayString) {
    //       setError("Date of birth cannot be in the future.");
    //       return false;
    //     }
    //   }
    //   const phoneRegex = /^\+?[\d\s\-()]+$/;

    //   if (form.phone.trim()) {
    //     const digits = form.phone.replace(/\D/g, "");

    //     if (
    //       !phoneRegex.test(form.phone.trim()) ||
    //       digits.length < 7 ||
    //       digits.length > 15
    //     ) {
    //       setError("Please enter a valid phone number.");
    //       return false;
    //     }
    //   }

    //   if (form.alternate_phone.trim()) {
    //     const digits = form.alternate_phone.replace(/\D/g, "");

    //     if (
    //       !phoneRegex.test(form.alternate_phone.trim()) ||
    //       digits.length < 7 ||
    //       digits.length > 15
    //     ) {
    //       setError("Please enter a valid alternate phone number.");
    //       return false;
    //     }
    //   }
    // }
    // if (step === 1) {
    //   if (showDepartments && !form.department_id) {
    //     setError("Please select a department.");
    //     return false;
    //   }

    //   if (showDesignations && !form.designation_id) {
    //     setError("Please select a designation.");
    //     return false;
    //   }

    //   if (showTeams && form.department_id && !form.team_id) {
    //     setError("Please select a team.");
    //     return false;
    //   }

    //   if (showBranches && !form.branch_id) {
    //     setError("Please select a branch.");
    //     return false;
    //   }

    //   if (showBranches && form.branch_id && !form.office_location_id) {
    //     setError("Please select an office location.");
    //     return false;
    //   }

    //   if (showSites && !form.site_id) {
    //     setError("Please select a site.");
    //     return false;
    //   }

    //   if (showPosts && form.site_id && !form.post_id) {
    //     setError("Please select a post.");
    //     return false;
    //   }

    //   if (!form.employment_type_id) {
    //     setError("Please select an employment type.");
    //     return false;
    //   }
    // }
    // if (step === 2) {
    //   if (!form.employment_status) {
    //     setError("Please select an employment status.");
    //     return false;
    //   }

    //   if (!form.joining_date) {
    //     setError("Joining date is required.");
    //     return false;
    //   }

    //   if (
    //     form.probation_end_date &&
    //     form.probation_end_date < form.joining_date
    //   ) {
    //     setError("Probation end date cannot be before joining date.");
    //     return false;
    //   }

    //   if (
    //     form.confirmation_date &&
    //     form.confirmation_date < form.joining_date
    //   ) {
    //     setError("Confirmation date cannot be before joining date.");
    //     return false;
    //   }

    //   if (
    //     form.employment_end_date &&
    //     form.employment_end_date < form.joining_date
    //   ) {
    //     setError("Employment end date cannot be before joining date.");
    //     return false;
    //   }

    //   if (
    //     form.probation_end_date &&
    //     form.confirmation_date &&
    //     form.confirmation_date < form.probation_end_date
    //   ) {
    //     setError("Confirmation date cannot be before probation end date.");
    //     return false;
    //   }
    // }
    if (step === 4) {
      if (customFieldsLoading) {
        setError("Please wait while custom employee fields are loading.");
        return false;
      }

      const requiredFields = customFieldDefinitions.filter(
        (field) => field.is_active && field.is_required,
      );

      for (const field of requiredFields) {
        const value = form.custom_fields?.[field.field_key];

        const isEmpty =
          value === null ||
          value === undefined ||
          (typeof value === "string" && value.trim() === "") ||
          (Array.isArray(value) && value.length === 0);

        if (isEmpty) {
          setError(`${field.label} is required.`);
          return false;
        }
      }
    }
    setError(null);
    return true;
  }

  function handleNextStep() {
    if (!validateFormStep(activeFormStep)) return;

    if (activeFormStep < EMPLOYEE_FORM_STEPS.length - 1) {
      setError(null);
      setActiveFormStep(activeFormStep + 1);
    }
  }

  function handlePreviousStep() {
    setError(null);
    setActiveFormStep((current) => Math.max(current - 1, 0));
  }

  async function handleConfirmStatus() {
    if (companyId === null || statusEmployee === null) return;

    const employee = statusEmployee;
    const nextActive = !employee.is_active;

    try {
      setSaving(true);

      // This action changes only employee active status.
      // Keep the other existing employee assignments intact.
      const payload = toPayload(toForm(employee));

      await updateEmployee(companyId, employee.id, {
        ...toUpdatePayload(payload),
        is_active: nextActive,
      });

      setStatusEmployee(null);
      setRefreshKey((current) => current + 1);
      showSuccess(
        nextActive
          ? "Employee enabled successfully."
          : "Employee disabled successfully.",
      );
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : "Unable to update employee status.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleViewActivity(employee: Employee) {
    if (companyId === null) return;

    try {
      setAuditOpen(true);
      setAuditEntityName(employeeName(employee));
      setAuditLogs([]);
      setAuditError(null);
      setAuditLoading(true);

      const logs = await getEntityAuditLogs(companyId, "EMPLOYEE", employee.id);
      setAuditLogs(logs);
    } catch (err) {
      setAuditError(
        err instanceof Error ? err.message : "Unable to load activity.",
      );
    } finally {
      setAuditLoading(false);
    }
  }

  function updateField<K extends keyof EmployeeForm>(
    key: K,
    value: EmployeeForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  if (companyId === null) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
        Select a company to manage employees.
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Employees</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Manage employee records for this company.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={!configurationReady}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[var(--brand-color)] px-3.5 text-xs font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={15} />
          Add Employee
        </button>
      </div>

      {organizationConfigurationError && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          Unable to load organization configuration:{" "}
          {organizationConfigurationError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name, code, email or phone..."
            className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-[var(--brand-color)] focus:ring-2 focus:ring-[var(--brand-color-soft)]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700"
        >
          <option value="">All employment statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {prettyStatus(item)}
            </option>
          ))}
        </select>

        <select
          value={activeFilter}
          onChange={(event) => {
            setActiveFilter(event.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-700"
        >
          <option value="">Active and inactive</option>
          <option value="true">Active only</option>
          <option value="false">Inactive only</option>
        </select>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="inline-flex items-center gap-2">
          <Users size={15} />
          {total} {total === 1 ? "employee" : "employees"} found
        </span>
      </div>

      {error && !showModal && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {loading ? (
          <div className="px-4 py-10 text-center text-xs text-slate-500">
            Loading employees...
          </div>
        ) : employees.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
              <Users size={19} />
            </div>
            <h3 className="mt-3 text-sm font-medium text-slate-900">
              {search ? "No matching employees" : "No employees yet"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {search
                ? "Try another search term or adjust your filters."
                : "Add your first employee to get started."}
            </p>
            {!search && (
              <button
                type="button"
                onClick={openCreateModal}
                disabled={!configurationReady}
                className="mt-3 text-xs font-medium text-[var(--brand-color)] hover:underline disabled:opacity-50"
              >
                Add employee
              </button>
            )}
          </div>
        ) : (
          <div className="max-h-[65dvh] overflow-auto">
            <table className="min-w-[900px] divide-y divide-slate-200">
              <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur">
                <tr>
                  {[
                    "Employee",
                    "Code",
                    "Contact",
                    "Joining Date",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((employee) => (
                  <tr
                    key={employee.id}
                    className={`transition-colors ${
                      employee.is_active
                        ? "hover:bg-slate-50/60"
                        : "bg-slate-50/70 hover:bg-slate-100/70"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-slate-900">
                        {employeeName(employee)}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {employee.work_email ||
                          employee.personal_email ||
                          "No email"}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {employee.employee_code}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {employee.phone || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {employee.joining_date || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="space-y-1">
                        <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                          {prettyStatus(employee.employment_status)}
                        </span>
                        <div>
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              employee.is_active
                                ? "bg-green-50 text-green-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {employee.is_active ? "Enabled" : "Disabled"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/employees/${employee.id}`)
                          }
                          className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--brand-color)] hover:bg-[var(--brand-color-soft)]"
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(employee)}
                          disabled={!configurationReady}
                          title="Edit employee"
                          aria-label={`Edit ${employeeName(employee)}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[var(--brand-color)] disabled:opacity-50"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusEmployee(employee)}
                          disabled={saving}
                          title={
                            employee.is_active
                              ? "Disable employee"
                              : "Enable employee"
                          }
                          aria-label={`${employee.is_active ? "Disable" : "Enable"} ${employeeName(employee)}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[var(--brand-color)] disabled:opacity-50"
                        >
                          <Power size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleViewActivity(employee)}
                          title="View activity"
                          aria-label={`View activity for ${employeeName(employee)}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[var(--brand-color)]"
                        >
                          <Activity size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-200 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <label htmlFor="employee-page-size">Rows per page</label>
            <select
              id="employee-page-size"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="h-9 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-900"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>
              {total === 0
                ? "0 results"
                : `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`}
            </span>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="min-h-9 rounded-md border border-slate-200 px-3 text-xs text-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs text-slate-500">
              Page {totalPages === 0 ? 0 : page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              className="min-h-9 rounded-md border border-slate-200 px-3 text-xs text-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4 py-5">
          <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 border-b border-slate-200 bg-white px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">
                {editingEmployee ? "Edit Employee" : "Add Employee"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {editingEmployee
                  ? "Update the employee's basic information."
                  : "Enter the employee's basic information. The employee code can be generated automatically."}
              </p>
            </div>

            {organizationConfigurationLoading ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500">
                Loading organization configuration...
              </div>
            ) : organizationConfigurationError ? (
              <div className="px-5 py-6">
                <p className="text-sm text-red-700">
                  {organizationConfigurationError}
                </p>
                <button
                  type="button"
                  onClick={() => setRefreshKey((current) => current + 1)}
                  className="mt-3 rounded-md border border-slate-200 px-3 py-2 text-xs"
                >
                  Refresh employee list
                </button>
              </div>
            ) : organizationConfiguration ? (
              <form onSubmit={handleSave} noValidate>
                <div className="space-y-5 px-5 py-5">
                  {error && (
                    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      {error}
                    </div>
                  )}
                  <div className="mb-6">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Step {activeFormStep + 1} of{" "}
                          {EMPLOYEE_FORM_STEPS.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {EMPLOYEE_FORM_STEPS[activeFormStep].description}
                        </p>
                      </div>

                      <span className="text-xs font-medium text-slate-500">
                        {Math.round(
                          ((activeFormStep + 1) / EMPLOYEE_FORM_STEPS.length) *
                            100,
                        )}
                        % complete
                      </span>
                    </div>

                    <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[var(--brand-color)] transition-all duration-300"
                        style={{
                          width: `${
                            ((activeFormStep + 1) /
                              EMPLOYEE_FORM_STEPS.length) *
                            100
                          }%`,
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {EMPLOYEE_FORM_STEPS.map((step, index) => (
                        <button
                          key={step.title}
                          type="button"
                          onClick={() => {
                            if (index <= activeFormStep) {
                              setError(null);
                              setActiveFormStep(index);
                              return;
                            }

                            if (
                              index === activeFormStep + 1 &&
                              validateFormStep(activeFormStep)
                            ) {
                              setActiveFormStep(index);
                            }
                          }}
                          className={`rounded-lg border px-2 py-3 text-left transition ${
                            index === activeFormStep
                              ? "border-[var(--brand-color)] bg-[var(--brand-color-soft)]"
                              : index < activeFormStep
                                ? "border-slate-200 bg-slate-50"
                                : "border-slate-200 bg-white"
                          }`}
                        >
                          <span className="block text-[10px] text-slate-500">
                            STEP {index + 1}
                          </span>
                          <span className="mt-1 block text-xs font-medium text-slate-800">
                            {step.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {activeFormStep === 0 && (
                    <>
                      <PersonalDetailsSection
                        form={form}
                        updateField={updateField}
                        editingEmployee={Boolean(editingEmployee)}
                        employee={editingEmployee}
                        companyId={companyId}
                      />

                      <AddressSection form={form} updateField={updateField} />

                      <EmergencyContactSection
                        form={form}
                        updateField={updateField}
                      />
                    </>
                  )}

                  {activeFormStep === 2 && (
                    <EmploymentDetailsSection
                      form={form}
                      updateField={updateField}
                      statuses={STATUSES}
                      prettyStatus={prettyStatus}
                      shifts={shifts}
                    />
                  )}

                  {activeFormStep === 3 && (
                    <QualificationsAdditionalSection
                      form={form}
                      updateField={updateField}
                    />
                  )}

                  {activeFormStep === 1 && (
                    <>
                      <JobDetailsSection
                        companyId={companyId}
                        form={form}
                        updateField={updateField}
                        departments={departments}
                        designations={designations}
                        teams={teams}
                        branches={branches}
                        sites={sites}
                        posts={posts}
                        employmentTypes={employmentTypes}
                        managers={managers}
                        loading={loading}
                        showDepartments={showDepartments}
                        showDesignations={showDesignations}
                        showTeams={showTeams}
                        showBranches={showBranches}
                        showSites={showSites}
                        showPosts={showPosts}
                      />
                    </>
                  )}

                  {activeFormStep === 4 && (
                    <AdditionalInformationSection
                      form={form}
                      updateField={updateField}
                      customFieldDefinitions={customFieldDefinitions}
                      customFieldsLoading={customFieldsLoading}
                      companyId={companyId}
                      onRefreshCustomFields={refreshCustomFieldDefinitions}
                    />
                  )}

                  {activeFormStep === 5 && (
                    <EmployeeDocumentsSection
                      documents={form.documents}
                      onChange={(documents) =>
                        updateField("documents", documents)
                      }
                    />
                  )}
                </div>

                <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-3">
                  <button
                    type="button"
                    onClick={handlePreviousStep}
                    disabled={saving || activeFormStep === 0}
                    className="h-9 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                      className="h-9 rounded-md px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleNextStep}
                      disabled={saving}
                      hidden={activeFormStep >= EMPLOYEE_FORM_STEPS.length - 1}
                      className="h-9 rounded-md bg-[var(--brand-color)] px-4 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                    >
                      Next
                    </button>

                    <button
                      type="submit"
                      disabled={saving || !configurationReady}
                      hidden={activeFormStep < EMPLOYEE_FORM_STEPS.length - 1}
                      className="h-9 rounded-md bg-[var(--brand-color)] px-4 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : editingEmployee
                          ? "Update Employee"
                          : "Create Employee"}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="px-5 py-10 text-center text-sm text-slate-500">
                Organization configuration is unavailable.
              </div>
            )}
          </div>
        </div>
      )}

      <StatusConfirmModal
        open={statusEmployee !== null}
        entityName={statusEmployee ? employeeName(statusEmployee) : ""}
        entityType="Employee"
        isActive={statusEmployee?.is_active ?? false}
        loading={saving}
        onConfirm={() => void handleConfirmStatus()}
        onClose={() => {
          if (!saving) setStatusEmployee(null);
        }}
      />

      <AuditLogModal
        open={auditOpen}
        entityName={auditEntityName}
        logs={auditLogs}
        loading={auditLoading}
        error={auditError}
        onClose={() => {
          setAuditOpen(false);
          setAuditLogs([]);
          setAuditError(null);
          setAuditEntityName("");
        }}
      />
    </div>
  );
}
