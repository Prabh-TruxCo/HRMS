"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { EmployeeFormField as Field, inputClass } from "./EmployeeFormField";
import { EmployeeForm } from "./employeeForm.types";
import { Employee, getEmployeeProfilePhoto } from "@/features/company/services/employeeService";

type PersonalDetails = Pick<
  EmployeeForm,
  | "first_name"
  | "middle_name"
  | "last_name"
  | "display_name"
  | "preferred_name"
  | "employee_code"
  | "date_of_birth"
  | "gender"
  | "marital_status"
  | "nationality"
  | "blood_group"
  | "phone"
  | "alternate_phone"
  | "personal_email"
  | "work_email"
  | "pan_number"
  | "aadhaar_number"
  | "passport_number"
  | "passport_expiry"
  | "driving_license_number"
  | "driving_license_expiry"
  | "work_permit_number"
  | "work_permit_expiry"
  | "national_id"
  | "height_cm"
  | "weight_kg"
  | "profile_photo"
>;

type PersonalDetailsSectionProps = {
  form: PersonalDetails;
  updateField: (
    key: keyof PersonalDetails,
    value: PersonalDetails[keyof PersonalDetails],
  ) => void;
  editingEmployee: boolean;
  employee?: Employee | null;
  companyId: number;
};


function ProfilePhotoPreview({
  previewUrl,
  companyId,
  employeeId,
  hasSavedPhoto,
}: {
  previewUrl: string | null;
  companyId: number;
  employeeId: number | null;
  hasSavedPhoto: boolean;
}) {
  const [savedPhotoUrl, setSavedPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    async function loadPhoto() {
      if (!employeeId || !hasSavedPhoto || previewUrl) {
        setSavedPhotoUrl(null);
        return;
      }

      try {
        const blob = await getEmployeeProfilePhoto(
          companyId,
          employeeId,
        );

        if (!cancelled) {
          objectUrl = URL.createObjectURL(blob);
          setSavedPhotoUrl(objectUrl);
        }
      } catch (error) {
        console.error("Failed to load employee profile photo:", error);
        if (!cancelled) {
          setSavedPhotoUrl(null);
        }
      }
    }

    loadPhoto();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [companyId, employeeId, hasSavedPhoto, previewUrl]);

  const imageUrl = previewUrl || savedPhotoUrl;

  if (!imageUrl) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        className="h-12 w-12 text-slate-400"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
    );
  }

  return (
    <Image
      src={imageUrl}
      alt="Employee profile preview"
      width={96}
      height={96}
      unoptimized
      className="h-full w-full object-cover"
    />
  );
}


export default function PersonalDetailsSection({
  form,
  updateField,
  editingEmployee,
  employee,
  companyId,
}: PersonalDetailsSectionProps) {
  const today = new Date().toISOString().split("T")[0];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Only clean up object URLs. No state updates inside this effect.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handlePhotoChange = (file?: File) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG or PNG image.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Profile photo must be smaller than 5 MB.");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const newPreviewUrl = URL.createObjectURL(file);

    setPreviewUrl(newPreviewUrl);
    updateField("profile_photo", file);
  };

  const removePhoto = () => {
    setPreviewUrl(null);
    updateField("profile_photo", null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section className="space-y-6">
      {/* Profile Photo */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
            <ProfilePhotoPreview
  previewUrl={previewUrl}
  companyId={companyId}
  employeeId={employee?.id ?? null}
  hasSavedPhoto={Boolean(employee?.profile_photo_url)}
/>
          </div>

          <div className="flex-1 space-y-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">
                Employee Profile Photo
              </h4>

              <p className="mt-1 text-xs text-slate-500">
                Upload a photo to identify the employee. JPG or PNG, maximum 5
                MB.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(e) => {
                  handlePhotoChange(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-slate-700"
              >
                {previewUrl ? "Change Photo" : "Upload Photo"}
              </button>

              {form.profile_photo && (
                <button
                  type="button"
                  onClick={removePhoto}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Profile */}
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Personal Profile
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="First Name *">
            <input
              required
              maxLength={100}
              value={form.first_name}
              onChange={(e) => updateField("first_name", e.target.value)}
              className={inputClass}
              placeholder="First name"
            />
          </Field>

          <Field label="Middle Name">
            <input
              maxLength={100}
              value={form.middle_name}
              onChange={(e) => updateField("middle_name", e.target.value)}
              className={inputClass}
              placeholder="Middle name"
            />
          </Field>

          <Field label="Last Name">
            <input
              maxLength={100}
              value={form.last_name}
              onChange={(e) => updateField("last_name", e.target.value)}
              className={inputClass}
              placeholder="Last name"
            />
          </Field>

          <Field label="Preferred Name">
            <input
              maxLength={100}
              value={form.preferred_name}
              onChange={(e) => updateField("preferred_name", e.target.value)}
              className={inputClass}
              placeholder="Name they prefer to be called"
            />
          </Field>

          <Field label="Display Name">
            <input
              maxLength={150}
              value={form.display_name}
              onChange={(e) => updateField("display_name", e.target.value)}
              className={inputClass}
              placeholder="Display name"
            />
          </Field>

          <Field label="Employee Code">
            <input
              value={form.employee_code}
              disabled={editingEmployee}
              onChange={(e) => updateField("employee_code", e.target.value)}
              className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-500`}
              placeholder={editingEmployee ? "" : "Auto-generated if blank"}
            />
          </Field>
        </div>
      </div>

      {/* Contact Information */}
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Contact Information
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Phone">
            <input
              type="tel"
              maxLength={30}
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className={inputClass}
              placeholder="Phone number"
            />
          </Field>

          <Field label="Alternate Phone">
            <input
              type="tel"
              maxLength={30}
              value={form.alternate_phone}
              onChange={(e) => updateField("alternate_phone", e.target.value)}
              className={inputClass}
              placeholder="Alternate phone number"
            />
          </Field>

          <Field label="Personal Email">
            <input
              type="email"
              maxLength={254}
              value={form.personal_email}
              onChange={(e) => updateField("personal_email", e.target.value)}
              className={inputClass}
              placeholder="name@example.com"
            />
          </Field>

          <Field label="Work Email">
            <input
              type="email"
              maxLength={254}
              value={form.work_email}
              onChange={(e) => updateField("work_email", e.target.value)}
              className={inputClass}
              placeholder="name@company.com"
            />
          </Field>
        </div>
      </div>

      {/* Personal Details */}
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Personal Details
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Date of Birth">
            <input
              type="date"
              max={today}
              value={form.date_of_birth}
              onChange={(e) => updateField("date_of_birth", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Gender">
            <select
              value={form.gender}
              onChange={(e) => updateField("gender", e.target.value)}
              className={inputClass}
            >
              <option value="">Not specified</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </Field>

          <Field label="Marital Status">
            <select
              value={form.marital_status}
              onChange={(e) => updateField("marital_status", e.target.value)}
              className={inputClass}
            >
              <option value="">Not specified</option>
              <option value="SINGLE">Single</option>
              <option value="MARRIED">Married</option>
              <option value="DIVORCED">Divorced</option>
              <option value="WIDOWED">Widowed</option>
              <option value="OTHER">Other</option>
            </select>
          </Field>

          <Field label="Nationality">
            <input
              maxLength={100}
              value={form.nationality}
              onChange={(e) => updateField("nationality", e.target.value)}
              className={inputClass}
              placeholder="Nationality"
            />
          </Field>

          <Field label="Blood Group">
            <select
              value={form.blood_group}
              onChange={(e) => updateField("blood_group", e.target.value)}
              className={inputClass}
            >
              <option value="">Not specified</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </Field>
        </div>
      </div>
      {/* Physical Information */}
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Physical Information
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Height (cm)">
            <input
              type="number"
              min="0"
              step="0.1"
              value={form.height_cm}
              onChange={(e) => updateField("height_cm", e.target.value)}
              className={inputClass}
              placeholder="e.g. 175"
            />
          </Field>

          <Field label="Weight (kg)">
            <input
              type="number"
              min="0"
              step="0.1"
              value={form.weight_kg}
              onChange={(e) => updateField("weight_kg", e.target.value)}
              className={inputClass}
              placeholder="e.g. 70"
            />
          </Field>
        </div>
      </div>
      {/* Identity & Documents */}

      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Identity & Documents
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="PAN Number">
            <input
              maxLength={20}
              value={form.pan_number}
              onChange={(e) =>
                updateField("pan_number", e.target.value.toUpperCase())
              }
              className={inputClass}
              placeholder={
                employee?.pan_number_masked
                  ? `Saved: ${employee.pan_number_masked}`
                  : "PAN number"
              }
            />
          </Field>

          <Field label="Aadhaar Number">
            <input
              type="text"
              inputMode="numeric"
              maxLength={12}
              value={form.aadhaar_number}
              onChange={(e) =>
                updateField(
                  "aadhaar_number",
                  e.target.value.replace(/\D/g, "").slice(0, 12),
                )
              }
              className={inputClass}
              placeholder={
                employee?.aadhaar_number_masked
                  ? `Saved: ${employee.aadhaar_number_masked}`
                  : "12-digit Aadhaar number"
              }
            />
          </Field>

          <Field label="Passport Number">
            <input
              maxLength={50}
              value={form.passport_number}
              onChange={(e) =>
                updateField("passport_number", e.target.value.toUpperCase())
              }
              className={inputClass}
              placeholder={
                employee?.passport_number_masked
                  ? `Saved: ${employee.passport_number_masked}`
                  : "Passport number"
              }
            />
          </Field>

          <Field label="Passport Expiry">
            <input
              type="date"
              value={form.passport_expiry}
              onChange={(e) => updateField("passport_expiry", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Driving Licence Number">
            <input
              maxLength={50}
              value={form.driving_license_number}
              onChange={(e) =>
                updateField("driving_license_number", e.target.value)
              }
              className={inputClass}
              placeholder={
                employee?.driving_license_number_masked
                  ? `Saved: ${employee.driving_license_number_masked}`
                  : "Licence number"
              }
            />
          </Field>

          <Field label="Driving Licence Expiry">
            <input
              type="date"
              value={form.driving_license_expiry}
              onChange={(e) =>
                updateField("driving_license_expiry", e.target.value)
              }
              className={inputClass}
            />
          </Field>

          <Field label="Work Permit / Visa Number">
            <input
              maxLength={100}
              value={form.work_permit_number}
              onChange={(e) =>
                updateField("work_permit_number", e.target.value)
              }
              className={inputClass}
              placeholder={
                employee?.work_permit_number_masked
                  ? `Saved: ${employee.work_permit_number_masked}`
                  : "Permit / visa number"
              }
            />
          </Field>

          <Field label="Work Permit / Visa Expiry">
            <input
              type="date"
              value={form.work_permit_expiry}
              onChange={(e) =>
                updateField("work_permit_expiry", e.target.value)
              }
              className={inputClass}
            />
          </Field>

          <Field label="National ID">
            <input
              maxLength={100}
              value={form.national_id}
              onChange={(e) => updateField("national_id", e.target.value)}
              className={inputClass}
              placeholder={
                employee?.national_id_masked
                  ? `Saved: ${employee.national_id_masked}`
                  : "National ID"
              }
            />
          </Field>
        </div>
      </div>
    </section>
  );
}
