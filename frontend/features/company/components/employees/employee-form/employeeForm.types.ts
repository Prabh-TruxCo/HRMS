export type EmployeeAddress = {
  id?: number;
  address_type: "PERMANENT" | "CORRESPONDENCE" | "TEMPORARY" | "OTHER";
  address_line_1: string;
  address_line_2: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  is_primary: boolean;
  effective_from: string;
  effective_to: string;
  is_active: boolean;
};

export type EmployeeEmergencyContact = {
  id?: number;
  name: string;
  relationship: string;
  phone: string;
  alternate_phone: string;
  email: string;
  priority: number;
  is_primary: boolean;
  effective_from: string;
  effective_to: string;
  is_active: boolean;
};

export type EmployeeQualification = {
  id?: number;
  qualification: string;
  specialization: string;
  institution: string;
  university: string;
  start_date: string;
  completion_date: string;
  grade: string;
  percentage: string;
  description: string;
  file: File | null;
  file_name?: string | null;
  file_size?: number | null;
  file_url?: string | null;
};

export type EmployeeExperience = {
  id?: number;
  company_name: string;
  job_title: string;
  employment_type: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
};

export type EmployeeCertification = {
  id?: number;
  certification_name: string;
  issuing_organization: string;
  credential_id: string;
  credential_url: string;
  issue_date: string;
  expiry_date: string;
  does_not_expire: boolean;
  description: string;
  file: File | null;
  file_name?: string | null;
  file_size?: number | null;
  file_url?: string | null;
};
export type EmployeeDocument = {
  id?: number;
  document_name: string;
  document_type: string;
  document_number: string;
  issue_date: string;
  expiry_date: string;
  description: string;
  file: File | null;
  file_name?: string | null;
  file_size?: number | null;
  file_url?: string | null;
};

export type EmployeeForm = {
  first_name: string;
  middle_name: string;
  last_name: string;
  display_name: string;
  employee_code: string;
  personal_email: string;
  work_email: string;
  phone: string;
  alternate_phone: string;
  date_of_birth: string;
  gender: string;
  joining_date: string;
  probation_end_date: string;
  confirmation_date: string;
  employment_end_date: string;
  employment_status: string;
  scheduling_type: string;
  default_shift_id: string;
  is_active: boolean;

  preferred_name: string;
  marital_status: string;
  nationality: string;
  blood_group: string;

  pan_number: string;
  aadhaar_number: string;
  passport_number: string;
  passport_expiry: string;
  driving_license_number: string;
  driving_license_expiry: string;
  work_permit_number: string;
  work_permit_expiry: string;
  national_id: string;

  height_cm: string;
  weight_kg: string;

  notes: string;
  department_id: string;
  designation_id: string;
  team_id: string;
  branch_id: string;
  site_id: string;
  employment_type_id: string;
  manager_id: string;
  post_id: string;
  office_location_id: string;
  addresses: EmployeeAddress[];
  emergency_contacts: EmployeeEmergencyContact[];
  qualifications: EmployeeQualification[];
  experiences: EmployeeExperience[];
  certifications: EmployeeCertification[];
  documents: EmployeeDocument[];
  weekly_schedule_pattern: string;

  profile_photo: File | null;

  custom_fields: Record<string, unknown>;
};
