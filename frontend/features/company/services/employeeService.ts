import {
  EmployeeAddress,
  EmployeeCertification,
  EmployeeDocument,
  EmployeeEmergencyContact,
  EmployeeExperience,
  EmployeeQualification,
} from "../components/employees/employee-form/employeeForm.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export type Employee = {
  id: number;
  company_id: number;
  user_id: number | null;
  employee_code: string;
  first_name: string;
  middle_name: string | null;
  last_name: string | null;
  display_name: string | null;
  preferred_name: string | null;
  marital_status: string | null;
  nationality: string | null;
  blood_group: string | null;

  pan_number: string | null;
  aadhaar_number: string | null;
  passport_number: string | null;
  passport_expiry: string | null;
  driving_license_number: string | null;
  driving_license_expiry: string | null;
  work_permit_number: string | null;
  work_permit_expiry: string | null;
  national_id: string | null;
  date_of_birth: string | null;
  gender: string | null;
  personal_email: string | null;
  work_email: string | null;
  phone: string | null;
  alternate_phone?: string | null;
  department_id: number | null;
  designation_id: number | null;
  team_id: number | null;
  branch_id: number | null;
  client_id: number | null;
  site_id: number | null;
  employment_type_id: number | null;
  manager_id: number | null;
  joining_date: string | null;
  probation_end_date: string | null;
  confirmation_date: string | null;
  post_id: number | null;
  employment_end_date: string | null;
  employment_status: string;
  scheduling_type: string;
  default_shift_id: number | null;
  is_active: boolean;
  height_cm: number | null;
  weight_kg: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  office_location_id: number | null;
  weekly_schedule_pattern: Record<string, "WORKING" | "OFF"> | null;
  addresses?: EmployeeAddress[];
  emergency_contacts?: EmployeeEmergencyContact[];
  qualifications?: EmployeeQualification[];
  experiences?: EmployeeExperience[];
  certifications?: EmployeeCertification[];
  documents?: EmployeeDocument[];
  custom_fields?: Record<string, unknown> | null;
  upload_targets?: EmployeeUploadTargets;

  pan_number_masked?: string | null;
  aadhaar_number_masked?: string | null;
  passport_number_masked?: string | null;
  driving_license_number_masked?: string | null;
  work_permit_number_masked?: string | null;
  national_id_masked?: string | null;
  profile_photo_url?: string | null;
  profile_photo_name?: string | null;
};

export type EmployeePayload = {
  employee_code?: string | null;
  user_id?: number | null;
  first_name: string;
  middle_name?: string | null;
  last_name?: string | null;
  display_name?: string | null;
  preferred_name?: string | null;
  marital_status?: string | null;
  nationality?: string | null;
  blood_group?: string | null;

  pan_number?: string | null;
  aadhaar_number?: string | null;
  passport_number?: string | null;
  passport_expiry?: string | null;
  driving_license_number?: string | null;
  driving_license_expiry?: string | null;
  work_permit_number?: string | null;
  work_permit_expiry?: string | null;
  national_id?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  personal_email?: string | null;
  work_email?: string | null;
  phone?: string | null;
  alternate_phone?: string | null;
  department_id?: number | null;
  designation_id?: number | null;
  team_id?: number | null;
  branch_id?: number | null;
  site_id?: number | null;
  post_id?: number | null;
  office_location_id: number | null;
  employment_type_id?: number | null;
  manager_id?: number | null;
  joining_date?: string | null;
  probation_end_date?: string | null;
  confirmation_date?: string | null;
  employment_end_date?: string | null;
  employment_status: string;
  scheduling_type: string;
  default_shift_id?: number | null;
  is_active: boolean;
  height_cm?: number | null;
  weight_kg?: number | null;
  notes?: string | null;
  custom_fields?: Record<string, unknown>;
  weekly_schedule_pattern?: Record<string, "WORKING" | "OFF"> | null;
  addresses?: EmployeeAddress[];
  emergency_contacts?: EmployeeEmergencyContact[];
  qualifications?: (Omit<EmployeeQualification, "file"> & {
    client_ref: string;
  })[];

  certifications?: (Omit<EmployeeCertification, "file"> & {
    client_ref: string;
  })[];

  documents?: (Omit<EmployeeDocument, "file"> & {
    client_ref: string;
  })[];
  experiences?: EmployeeExperience[];
};

export type EmployeeQueryParams = {
  page?: number;
  page_size?: number;
  search?: string;
  department_id?: number;
  branch_id?: number;
  team_id?: number;
  employment_status?: string;
  is_active?: boolean;
};

export type PaginatedEmployeesResponse = {
  employees: Employee[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type EmployeeUploadTarget = {
  client_ref: string | null;
  id: number;
};

export type EmployeeUploadTargets = {
  qualifications?: EmployeeUploadTarget[];
  certifications?: EmployeeUploadTarget[];
  documents?: EmployeeUploadTarget[];
};

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "Something went wrong.";

    try {
      const data = await response.json();

      if (typeof data?.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data?.detail)) {
        message = data.detail
          .map((item: { msg?: string }) => item.msg ?? "Invalid input")
          .join(", ");
      }
    } catch {
      // Keep the default message if the response is not JSON.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function getEmployees(
  companyId: number,
  params: EmployeeQueryParams = {},
): Promise<PaginatedEmployeesResponse> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    page_size: String(params.page_size ?? 20),
  });

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.department_id !== undefined) {
    query.set("department_id", String(params.department_id));
  }

  if (params.branch_id !== undefined) {
    query.set("branch_id", String(params.branch_id));
  }

  if (params.team_id !== undefined) {
    query.set("team_id", String(params.team_id));
  }

  if (params.employment_status) {
    query.set("employment_status", params.employment_status);
  }

  if (params.is_active !== undefined) {
    query.set("is_active", String(params.is_active));
  }

  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees?${query.toString()}`,
    {
      method: "GET",
      credentials: "include",
    },
  );

  return handleResponse<PaginatedEmployeesResponse>(response);
}

export async function getEmployee(
  companyId: number,
  employeeId: number,
): Promise<Employee> {
  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees/${employeeId}`,
    {
      method: "GET",
      credentials: "include",
    },
  );

  return handleResponse<Employee>(response);
}

export async function createEmployee(
  companyId: number,
  payload: EmployeePayload,
): Promise<Employee> {
  const response = await fetch(`${API_URL}/companies/${companyId}/employees`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return handleResponse<Employee>(response);
}

export async function updateEmployee(
  companyId: number,
  employeeId: number,
  payload: EmployeePayload,
): Promise<Employee> {
  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees/${employeeId}`,
    {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );

  return handleResponse<Employee>(response);
}

export type EmployeeFieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "DATE"
  | "EMAIL"
  | "PHONE"
  | "BOOLEAN"
  | "SELECT"
  | "MULTISELECT";

export interface EmployeeFieldOption {
  label: string;
  value: string | number;
}

export interface EmployeeFieldDefinition {
  id: number;
  company_id: number;
  field_key: string;
  label: string;
  section: string;
  description: string | null;
  field_type: EmployeeFieldType;
  is_required: boolean;
  is_active: boolean;
  display_order: number;
  options_json: EmployeeFieldOption[] | Record<string, unknown> | null;
  validation_json: Record<string, unknown> | null;
  is_searchable: boolean;
}

export type EmployeeFieldDefinitionPayload = {
  field_key: string;
  label: string;
  section: string;
  description?: string | null;
  field_type: EmployeeFieldType;
  is_required: boolean;
  is_active: boolean;
  display_order: number;
  options_json?: EmployeeFieldOption[] | Record<string, unknown> | null;
  validation_json?: Record<string, unknown> | null;
  is_searchable: boolean;
};

export interface EmployeeFieldDefinitionList {
  fields: EmployeeFieldDefinition[];
  total: number;
}

/**
 * Fetch active custom employee fields for the selected company.
 */
export async function getEmployeeFieldDefinitions(
  companyId: number,
): Promise<EmployeeFieldDefinition[]> {
  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees/field-definitions`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  const data = await handleResponse(response);

  // Support either a wrapped response or a direct array.
  if (Array.isArray(data)) {
    return data as EmployeeFieldDefinition[];
  }

  return (data as EmployeeFieldDefinitionList).fields ?? [];
}

/**
 * Create a custom employee field for the selected company.
 */
export async function createEmployeeFieldDefinition(
  companyId: number,
  payload: EmployeeFieldDefinitionPayload,
): Promise<EmployeeFieldDefinition> {
  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees/field-definitions`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  return handleResponse<EmployeeFieldDefinition>(response);
}

export async function getEmployeeProfilePhoto(
  companyId: number,
  employeeId: number,
): Promise<Blob> {
  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees/${employeeId}/profile-photo`,
    {
      method: "GET",
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error("Unable to load employee profile photo.");
  }

  return response.blob();
}

export async function uploadEmployeeProfilePhoto(
  companyId: number,
  employeeId: number,
  file: File,
) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees/${employeeId}/profile-photo`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}

export async function uploadEmployeeAttachment(
  companyId: number,
  employeeId: number,
  attachmentType: "qualification" | "certification" | "document",
  recordId: number,
  file: File,
) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/companies/${companyId}/employees/${employeeId}/files/${attachmentType}/${recordId}`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}
