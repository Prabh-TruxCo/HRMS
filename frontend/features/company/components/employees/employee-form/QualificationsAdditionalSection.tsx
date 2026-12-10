"use client";

import type {
  EmployeeForm,
  EmployeeQualification,
  EmployeeExperience,
  EmployeeCertification,
} from "./employeeForm.types";

type Props = {
  form: EmployeeForm;
  updateField: <K extends keyof EmployeeForm>(
    field: K,
    value: EmployeeForm[K],
  ) => void;
};
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
export default function QualificationsAdditionalSection({
  form,
  updateField,
}: Props) {
  const updateQualification = <K extends keyof EmployeeQualification>(
    index: number,
    field: K,
    value: EmployeeQualification[K],
  ) => {
    updateField(
      "qualifications",
      form.qualifications.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const updateExperience = <K extends keyof EmployeeExperience>(
    index: number,
    field: K,
    value: EmployeeExperience[K],
  ) => {
    updateField(
      "experiences",
      form.experiences.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const updateCertification = <K extends keyof EmployeeCertification>(
    index: number,
    field: K,
    value: EmployeeCertification[K],
  ) => {
    updateField(
      "certifications",
      form.certifications.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const inputClass = "w-full rounded-lg border px-3 py-2 text-sm";
  const labelClass = "mb-1 block text-sm font-medium";

  return (
    <section className="space-y-8">
      {/* EDUCATION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">
              Educational Qualifications
            </h3>
            <p className="text-sm text-gray-500">
              Add the employee&apos;s academic qualifications.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              updateField("qualifications", [
                ...form.qualifications,
                {
                  qualification: "",
                  specialization: "",
                  institution: "",
                  university: "",
                  start_date: "",
                  completion_date: "",
                  grade: "",
                  percentage: "",
                  description: "",
                  file: null,
                },
              ])
            }
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            + Add Education
          </button>
        </div>

        {form.qualifications.map((item, index) => (
          <div
            key={item.id ?? index}
            className="space-y-4 rounded-xl border p-4"
          >
            <div className="flex justify-between">
              <h4 className="text-sm font-semibold">
                Qualification {index + 1}
              </h4>
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "qualifications",
                    form.qualifications.filter((_, i) => i !== index),
                  )
                }
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Qualification</label>
                <input
                  className={inputClass}
                  value={item.qualification}
                  onChange={(e) =>
                    updateQualification(index, "qualification", e.target.value)
                  }
                  placeholder="e.g. Bachelor's Degree"
                />
              </div>

              <div>
                <label className={labelClass}>Specialization</label>
                <input
                  className={inputClass}
                  value={item.specialization}
                  onChange={(e) =>
                    updateQualification(index, "specialization", e.target.value)
                  }
                  placeholder="e.g. Computer Science"
                />
              </div>

              <div>
                <label className={labelClass}>Institution</label>
                <input
                  className={inputClass}
                  value={item.institution}
                  onChange={(e) =>
                    updateQualification(index, "institution", e.target.value)
                  }
                  placeholder="College or school"
                />
              </div>

              <div>
                <label className={labelClass}>University / Board</label>
                <input
                  className={inputClass}
                  value={item.university}
                  onChange={(e) =>
                    updateQualification(index, "university", e.target.value)
                  }
                  placeholder="University or board name"
                />
              </div>

              <div>
                <label className={labelClass}>Start Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={item.start_date}
                  onChange={(e) =>
                    updateQualification(index, "start_date", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Completion Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={item.completion_date}
                  onChange={(e) =>
                    updateQualification(
                      index,
                      "completion_date",
                      e.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Grade / CGPA</label>
                <input
                  className={inputClass}
                  value={item.grade}
                  onChange={(e) =>
                    updateQualification(index, "grade", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Percentage</label>
                <input
                  className={inputClass}
                  value={item.percentage}
                  onChange={(e) =>
                    updateQualification(index, "percentage", e.target.value)
                  }
                  placeholder="e.g. 85%"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass}
                rows={2}
                value={item.description}
                onChange={(e) =>
                  updateQualification(index, "description", e.target.value)
                }
              />
            </div>

            {/* EDUCATION DOCUMENT UPLOAD */}
            <div className="rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
              <label className="mb-2 block text-sm font-medium">
                Education Document
              </label>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;

                  if (!file) return;

                  if (file.size > 5 * 1024 * 1024) {
                    alert("File size cannot exceed 5 MB.");
                    e.target.value = "";
                    return;
                  }

                  updateQualification(index, "file", file);
                }}
                className="block w-full text-sm"
              />
              {!item.file && item.file_url && (
                <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.file_name || "Existing document"}
                    </p>
                    <p className="text-xs text-gray-500">
                      Previously uploaded document
                      {item.file_size
                        ? ` · ${(item.file_size / 1024 / 1024).toFixed(2)} MB`
                        : ""}
                    </p>
                  </div>

                  <a
                    href={`${API_URL}${item.file_url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-3 text-sm font-medium text-indigo-600 hover:underline"
                  >
                    View
                  </a>
                </div>
              )}
              {item.file && (
                <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M14 2v6h6"
                        />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {item.file.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {(item.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateQualification(index, "file", null)}
                    className="ml-3 text-sm text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              )}

              <p className="mt-2 text-xs text-gray-500">
                PDF, JPG or PNG · Maximum 5 MB
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* PREVIOUS EXPERIENCE */}
      <div className="space-y-4 border-t pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">
              Previous Work Experience
            </h3>
            <p className="text-sm text-gray-500">
              Add previous employment details.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              updateField("experiences", [
                ...form.experiences,
                {
                  company_name: "",
                  job_title: "",
                  employment_type: "",
                  location: "",
                  start_date: "",
                  end_date: "",
                  is_current: false,
                  description: "",
                },
              ])
            }
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            + Add Experience
          </button>
        </div>

        {form.experiences.map((item, index) => (
          <div
            key={item.id ?? index}
            className="space-y-4 rounded-xl border p-4"
          >
            <div className="flex justify-between">
              <h4 className="text-sm font-semibold">Experience {index + 1}</h4>
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "experiences",
                    form.experiences.filter((_, i) => i !== index),
                  )
                }
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Company Name</label>
                <input
                  className={inputClass}
                  value={item.company_name}
                  onChange={(e) =>
                    updateExperience(index, "company_name", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Job Title</label>
                <input
                  className={inputClass}
                  value={item.job_title}
                  onChange={(e) =>
                    updateExperience(index, "job_title", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Employment Type</label>
                <input
                  className={inputClass}
                  value={item.employment_type}
                  onChange={(e) =>
                    updateExperience(index, "employment_type", e.target.value)
                  }
                  placeholder="e.g. Full-time, Contract"
                />
              </div>

              <div>
                <label className={labelClass}>Location</label>
                <input
                  className={inputClass}
                  value={item.location}
                  onChange={(e) =>
                    updateExperience(index, "location", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Start Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={item.start_date}
                  onChange={(e) =>
                    updateExperience(index, "start_date", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>End Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={item.end_date}
                  disabled={item.is_current}
                  onChange={(e) =>
                    updateExperience(index, "end_date", e.target.value)
                  }
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.is_current}
                onChange={(e) => {
                  updateExperience(index, "is_current", e.target.checked);
                  if (e.target.checked) {
                    updateExperience(index, "end_date", "");
                  }
                }}
              />
              This is my current employment
            </label>

            <div>
              <label className={labelClass}>
                Responsibilities / Description
              </label>
              <textarea
                className={inputClass}
                rows={3}
                value={item.description}
                onChange={(e) =>
                  updateExperience(index, "description", e.target.value)
                }
              />
            </div>
          </div>
        ))}
      </div>

      {/* CERTIFICATIONS */}
      <div className="space-y-4 border-t pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Certifications</h3>
            <p className="text-sm text-gray-500">
              Add professional certifications and credentials.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              updateField("certifications", [
                ...form.certifications,
                {
                  certification_name: "",
                  issuing_organization: "",
                  credential_id: "",
                  credential_url: "",
                  issue_date: "",
                  expiry_date: "",
                  does_not_expire: false,
                  description: "",
                  file: null,
                },
              ])
            }
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            + Add Certification
          </button>
        </div>

        {form.certifications.map((item, index) => (
          <div
            key={item.id ?? index}
            className="space-y-4 rounded-xl border p-4"
          >
            <div className="flex justify-between">
              <h4 className="text-sm font-semibold">
                Certification {index + 1}
              </h4>

              <button
                type="button"
                onClick={() =>
                  updateField(
                    "certifications",
                    form.certifications.filter((_, i) => i !== index),
                  )
                }
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Certification Name</label>
                <input
                  className={inputClass}
                  value={item.certification_name}
                  onChange={(e) =>
                    updateCertification(
                      index,
                      "certification_name",
                      e.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Issuing Organization</label>
                <input
                  className={inputClass}
                  value={item.issuing_organization}
                  onChange={(e) =>
                    updateCertification(
                      index,
                      "issuing_organization",
                      e.target.value,
                    )
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Credential ID</label>
                <input
                  className={inputClass}
                  value={item.credential_id}
                  onChange={(e) =>
                    updateCertification(index, "credential_id", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Credential URL</label>
                <input
                  type="url"
                  className={inputClass}
                  value={item.credential_url}
                  onChange={(e) =>
                    updateCertification(index, "credential_url", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Issue Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={item.issue_date}
                  onChange={(e) =>
                    updateCertification(index, "issue_date", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Expiry Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={item.expiry_date}
                  disabled={item.does_not_expire}
                  onChange={(e) =>
                    updateCertification(index, "expiry_date", e.target.value)
                  }
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.does_not_expire}
                onChange={(e) => {
                  updateCertification(
                    index,
                    "does_not_expire",
                    e.target.checked,
                  );

                  if (e.target.checked) {
                    updateCertification(index, "expiry_date", "");
                  }
                }}
              />
              This certification does not expire
            </label>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass}
                rows={2}
                value={item.description}
                onChange={(e) =>
                  updateCertification(index, "description", e.target.value)
                }
              />
            </div>

            {/* CERTIFICATE UPLOAD */}
            <div className="rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
              <label className="mb-2 block text-sm font-medium">
                Certificate Document
              </label>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;

                  if (!file) return;

                  if (file.size > 5 * 1024 * 1024) {
                    alert("File size cannot exceed 5 MB.");
                    e.target.value = "";
                    return;
                  }

                  updateCertification(index, "file", file);
                }}
                className="block w-full text-sm"
              />
              {!item.file && item.file_url && (
                <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.file_name || "Existing document"}
                    </p>
                    <p className="text-xs text-gray-500">
                      Previously uploaded document
                      {item.file_size
                        ? ` · ${(item.file_size / 1024 / 1024).toFixed(2)} MB`
                        : ""}
                    </p>
                  </div>

                  <a
                    href={`${API_URL}${item.file_url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-3 text-sm font-medium text-indigo-600 hover:underline"
                  >
                    View
                  </a>
                </div>
              )}
              {item.file && (
                <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M14 2v6h6"
                        />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {item.file.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {(item.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateCertification(index, "file", null)}
                    className="ml-3 text-sm text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              )}

              <p className="mt-2 text-xs text-gray-500">
                PDF, JPG or PNG · Maximum 5 MB
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
