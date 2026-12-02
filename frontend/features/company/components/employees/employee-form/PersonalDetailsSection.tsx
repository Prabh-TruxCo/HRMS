import { EmployeeFormField as Field, inputClass } from "./EmployeeFormField";

type PersonalDetails = {
  first_name: string;
  middle_name: string;
  last_name: string;
  display_name: string;
  preferred_name: string;
  employee_code: string;
  date_of_birth: string;
  gender: string;
  marital_status: string;
  nationality: string;
  blood_group: string;
  phone: string;
  alternate_phone: string;
  personal_email: string;
  work_email: string;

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
};

type PersonalDetailsSectionProps = {
  form: PersonalDetails;
  updateField: <K extends keyof PersonalDetails>(
    key: K,
    value: PersonalDetails[K],
  ) => void;
  editingEmployee: boolean;
};

export default function PersonalDetailsSection({
  form,
  updateField,
  editingEmployee,
}: PersonalDetailsSectionProps) {
  const today = new Date().toISOString().split("T")[0];

  return (
    <section className="space-y-6">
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
              placeholder="PAN number"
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
              placeholder="12-digit Aadhaar number"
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
              placeholder="Passport number"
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
              placeholder="Licence number"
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
              placeholder="Permit / visa number"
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
              placeholder="National ID"
            />
          </Field>
        </div>
      </div>
    </section>
  );
}
