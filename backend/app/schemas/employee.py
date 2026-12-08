from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator


def empty_date_to_none(value):
    if isinstance(value, str) and not value.strip():
        return None
    return value


class EmployeeAddressRequest(BaseModel):
    id: int | None = None
    address_type: str
    address_line_1: str
    address_line_2: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = None
    postal_code: str | None = None
    is_primary: bool = False
    effective_from: date | None = None
    effective_to: date | None = None
    is_active: bool = True

    @field_validator("effective_from", "effective_to", mode="before")
    @classmethod
    def normalize_dates(cls, value):
        return empty_date_to_none(value)


class EmployeeEmergencyContactRequest(BaseModel):
    id: int | None = None
    name: str
    relationship: str | None = None
    phone: str
    alternate_phone: str | None = None
    email: str | None = None
    priority: int = 1
    is_primary: bool = False
    effective_from: date | None = None
    effective_to: date | None = None
    is_active: bool = True

    @field_validator("effective_from", "effective_to", mode="before")
    @classmethod
    def normalize_dates(cls, value):
        return empty_date_to_none(value)


class EmployeeQualificationRequest(BaseModel):
    id: int | None = None
    client_ref: str | None = None
    qualification: str
    specialization: str | None = None
    institution: str | None = None
    university: str | None = None
    start_date: date | None = None
    completion_date: date | None = None
    grade: str | None = None
    percentage: str | None = None
    description: str | None = None

    @field_validator("start_date", "completion_date", mode="before")
    @classmethod
    def normalize_dates(cls, value):
        return empty_date_to_none(value)


class EmployeeExperienceRequest(BaseModel):
    id: int | None = None
    company_name: str
    job_title: str | None = None
    employment_type: str | None = None
    location: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool = False
    description: str | None = None

    @field_validator("start_date", "end_date", mode="before")
    @classmethod
    def normalize_dates(cls, value):
        return empty_date_to_none(value)


class EmployeeCertificationRequest(BaseModel):
    id: int | None = None
    client_ref: str | None = None
    certification_name: str
    issuing_organization: str | None = None
    credential_id: str | None = None
    credential_url: str | None = None
    issue_date: date | None = None
    expiry_date: date | None = None
    does_not_expire: bool = False
    description: str | None = None

    @field_validator("issue_date", "expiry_date", mode="before")
    @classmethod
    def normalize_dates(cls, value):
        return empty_date_to_none(value)


class EmployeeDocumentRequest(BaseModel):
    id: int | None = None
    client_ref: str | None = None
    document_name: str
    document_type: str | None = None
    document_number: str | None = None
    issue_date: date | None = None
    expiry_date: date | None = None
    description: str | None = None

    @field_validator("issue_date", "expiry_date", mode="before")
    @classmethod
    def normalize_dates(cls, value):
        return empty_date_to_none(value)


class EmployeeAddressResponse(EmployeeAddressRequest):
    id: int
    model_config = ConfigDict(from_attributes=True)


class EmployeeEmergencyContactResponse(EmployeeEmergencyContactRequest):
    id: int
    model_config = ConfigDict(from_attributes=True)


class EmployeeQualificationResponse(EmployeeQualificationRequest):
    id: int
    file_name: str | None = None
    file_size: int | None = None
    file_url: str | None = None
    model_config = ConfigDict(from_attributes=True)


class EmployeeExperienceResponse(EmployeeExperienceRequest):
    id: int
    model_config = ConfigDict(from_attributes=True)


class EmployeeCertificationResponse(EmployeeCertificationRequest):
    id: int
    file_name: str | None = None
    file_size: int | None = None
    file_url: str | None = None
    model_config = ConfigDict(from_attributes=True)


class EmployeeDocumentResponse(EmployeeDocumentRequest):
    id: int
    file_name: str | None = None
    file_size: int | None = None
    file_url: str | None = None
    model_config = ConfigDict(from_attributes=True)


class EmployeeCreateRequest(BaseModel):
    employee_code: str | None = Field(default=None, min_length=1, max_length=50)

    first_name: str = Field(min_length=1, max_length=100)
    middle_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    display_name: str | None = Field(default=None, max_length=200)

    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=30)

    personal_email: str | None = Field(default=None, max_length=255)
    work_email: str | None = Field(default=None, max_length=255)
    phone: str | None = Field(default=None, max_length=30)
    alternate_phone: str | None = Field(default=None, max_length=30)

    user_id: int | None = Field(default=None, gt=0)
    department_id: int | None = Field(default=None, gt=0)
    designation_id: int | None = Field(default=None, gt=0)
    team_id: int | None = Field(default=None, gt=0)
    branch_id: int | None = Field(default=None, gt=0)
    office_location_id: int | None = Field(default=None, gt=0)
    site_id: int | None = Field(default=None, gt=0)
    post_id: int | None = Field(default=None, gt=0)
    employment_type_id: int | None = Field(default=None, gt=0)
    manager_id: int | None = Field(default=None, gt=0)

    joining_date: date | None = None
    probation_end_date: date | None = None
    confirmation_date: date | None = None
    employment_end_date: date | None = None

    employment_status: str = Field(default="DRAFT", min_length=1, max_length=30)
    is_active: bool = True

    height_cm: float | None = Field(default=None, gt=0, le=300)
    weight_kg: float | None = Field(default=None, gt=0, le=500)
    notes: str | None = None

    custom_fields: dict[str, Any] = Field(default_factory=dict)
    preferred_name: str | None = None
    marital_status: str | None = None
    nationality: str | None = None
    blood_group: str | None = None

    pan_number: str | None = None
    aadhaar_number: str | None = None
    passport_number: str | None = None
    passport_expiry: date | None = None
    driving_license_number: str | None = None
    driving_license_expiry: date | None = None
    work_permit_number: str | None = None
    work_permit_expiry: date | None = None
    national_id: str | None = None

    scheduling_type: str = "ROSTER_BASED"
    default_shift_id: int | None = None
    weekly_schedule_pattern: dict[str, str] | None = None

    addresses: list[EmployeeAddressRequest] = Field(default_factory=list)
    emergency_contacts: list[EmployeeEmergencyContactRequest] = Field(
        default_factory=list
    )
    qualifications: list[EmployeeQualificationRequest] = Field(default_factory=list)
    experiences: list[EmployeeExperienceRequest] = Field(default_factory=list)
    certifications: list[EmployeeCertificationRequest] = Field(default_factory=list)
    documents: list[EmployeeDocumentRequest] = Field(default_factory=list)


class EmployeeUpdateRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    middle_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    display_name: str | None = Field(default=None, max_length=200)

    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=30)

    personal_email: str | None = Field(default=None, max_length=255)
    work_email: str | None = Field(default=None, max_length=255)
    phone: str | None = Field(default=None, max_length=30)
    alternate_phone: str | None = Field(default=None, max_length=30)

    user_id: int | None = Field(default=None, gt=0)
    department_id: int | None = Field(default=None, gt=0)
    designation_id: int | None = Field(default=None, gt=0)
    team_id: int | None = Field(default=None, gt=0)
    branch_id: int | None = Field(default=None, gt=0)
    office_location_id: int | None = Field(default=None, gt=0)
    site_id: int | None = Field(default=None, gt=0)
    post_id: int | None = Field(default=None, gt=0)
    employment_type_id: int | None = Field(default=None, gt=0)
    manager_id: int | None = Field(default=None, gt=0)

    joining_date: date | None = None
    probation_end_date: date | None = None
    confirmation_date: date | None = None
    employment_end_date: date | None = None

    employment_status: str = Field(min_length=1, max_length=30)
    is_active: bool

    height_cm: float | None = Field(default=None, gt=0, le=300)
    weight_kg: float | None = Field(default=None, gt=0, le=500)
    notes: str | None = None

    custom_fields: dict[str, Any] = Field(default_factory=dict)
    preferred_name: str | None = None
    marital_status: str | None = None
    nationality: str | None = None
    blood_group: str | None = None

    pan_number: str | None = None
    aadhaar_number: str | None = None
    passport_number: str | None = None
    passport_expiry: date | None = None
    driving_license_number: str | None = None
    driving_license_expiry: date | None = None
    work_permit_number: str | None = None
    work_permit_expiry: date | None = None
    national_id: str | None = None

    scheduling_type: str | None = None
    default_shift_id: int | None = None
    weekly_schedule_pattern: dict[str, str] | None = None

    addresses: list[EmployeeAddressRequest] | None = None
    emergency_contacts: list[EmployeeEmergencyContactRequest] | None = None
    qualifications: list[EmployeeQualificationRequest] | None = None
    experiences: list[EmployeeExperienceRequest] | None = None
    certifications: list[EmployeeCertificationRequest] | None = None
    documents: list[EmployeeDocumentRequest] | None = None


class EmployeeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    user_id: int | None

    employee_code: str
    first_name: str
    middle_name: str | None
    last_name: str | None
    display_name: str | None

    date_of_birth: date | None
    gender: str | None
    personal_email: str | None
    work_email: str | None
    phone: str | None
    alternate_phone: str | None

    department_id: int | None
    designation_id: int | None
    team_id: int | None
    branch_id: int | None
    office_location_id: int | None
    site_id: int | None
    post_id: int | None
    employment_type_id: int | None
    manager_id: int | None

    joining_date: date | None
    probation_end_date: date | None
    confirmation_date: date | None
    employment_end_date: date | None

    employment_status: str
    is_active: bool
    height_cm: float | None
    weight_kg: float | None
    notes: str | None
    custom_fields: dict[str, Any] = Field(default_factory=dict)

    created_at: datetime
    updated_at: datetime

    preferred_name: str | None = None
    marital_status: str | None = None
    nationality: str | None = None
    blood_group: str | None = None
    
    # Masked identity numbers (never return original values)
    pan_number_masked: str | None = None
    aadhaar_number_masked: str | None = None
    passport_number_masked: str | None = None
    driving_license_number_masked: str | None = None
    work_permit_number_masked: str | None = None
    national_id_masked: str | None = None

    # Keep expiry dates available
    passport_expiry: date | None = None
    driving_license_expiry: date | None = None
    work_permit_expiry: date | None = None

    scheduling_type: str = "ROSTER_BASED"
    default_shift_id: int | None = None
    weekly_schedule_pattern: dict[str, str] | None = None

    profile_photo_url: str | None = None
    profile_photo_name: str | None = None

    addresses: list[EmployeeAddressResponse] = Field(default_factory=list)
    emergency_contacts: list[EmployeeEmergencyContactResponse] = Field(
        default_factory=list
    )
    qualifications: list[EmployeeQualificationResponse] = Field(default_factory=list)
    experiences: list[EmployeeExperienceResponse] = Field(default_factory=list)
    certifications: list[EmployeeCertificationResponse] = Field(default_factory=list)
    documents: list[EmployeeDocumentResponse] = Field(default_factory=list)
    upload_targets: dict[str, list[dict[str, Any]]] = Field(default_factory=dict)


class EmployeeListResponse(BaseModel):
    employees: list[EmployeeResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
