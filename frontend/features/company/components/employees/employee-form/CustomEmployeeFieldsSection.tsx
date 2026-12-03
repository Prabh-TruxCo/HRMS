"use client";

import { useState } from "react";
import {
  EmployeeFieldDefinition,
  EmployeeFieldOption,
  EmployeeFieldType,
  EmployeeFieldDefinitionPayload,
  createEmployeeFieldDefinition,
} from "@/features/company/services/employeeService";

type CustomFieldValues = Record<string, unknown>;

type Props = {
  definitions: EmployeeFieldDefinition[];
  values: CustomFieldValues;
  loading: boolean;
  companyId: number | null;
  onRefresh: () => Promise<void>;
  onChange: (values: CustomFieldValues) => void;
};

type FieldOptionDraft = {
  label: string;
};

const FIELD_TYPES: { value: EmployeeFieldType; label: string }[] = [
  { value: "TEXT", label: "Text" },
  { value: "TEXTAREA", label: "Long Text" },
  { value: "NUMBER", label: "Number" },
  { value: "DATE", label: "Date" },
  { value: "EMAIL", label: "Email" },
  { value: "PHONE", label: "Phone" },
  { value: "BOOLEAN", label: "Yes / No" },
  { value: "SELECT", label: "Dropdown (Single Select)" },
  { value: "MULTISELECT", label: "Multiple Select" },
];

function getCustomFieldOptions(
  optionsJson: EmployeeFieldDefinition["options_json"],
): EmployeeFieldOption[] {
  if (!optionsJson) return [];

  if (Array.isArray(optionsJson)) {
    return optionsJson.filter(
      (item): item is EmployeeFieldOption =>
        typeof item === "object" &&
        item !== null &&
        "label" in item &&
        "value" in item,
    );
  }

  return Object.entries(optionsJson).map(([value, label]) => ({
    value,
    label: String(label),
  }));
}

function getInputClass() {
  return "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-[var(--brand-color)] focus:ring-2 focus:ring-[var(--brand-color-soft)]";
}

function generateFieldKey(label: string) {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 100);
}

function generateOptionValue(label: string) {
  return label
    .trim()
    .toLowerCase()
    .replace(/\+/g, "_positive")
    .replace(/-/g, "_negative")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export default function CustomEmployeeFieldsSection({
  definitions,
  values,
  loading,
  companyId,
  onRefresh,
  onChange,
}: Props) {
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [label, setLabel] = useState("");
  const [section, setSection] = useState("Additional Information");
  const [description, setDescription] = useState("");
  const [fieldType, setFieldType] = useState<EmployeeFieldType>("TEXT");
  const [required, setRequired] = useState(false);
  const [options, setOptions] = useState<FieldOptionDraft[]>([{ label: "" }]);

  function resetModal() {
    setLabel("");
    setSection("Additional Information");
    setDescription("");
    setFieldType("TEXT");
    setRequired(false);
    setOptions([{ label: "" }]);
    setError("");
  }

  function closeModal() {
    if (saving) return;
    setShowModal(false);
    resetModal();
  }

  function updateValue(fieldKey: string, value: unknown) {
    onChange({
      ...values,
      [fieldKey]: value,
    });
  }

  async function handleCreateField() {
    if (!companyId) {
      setError("Please select a company first.");
      return;
    }

    const cleanLabel = label.trim();
    const cleanSection = section.trim();
    const fieldKey = generateFieldKey(cleanLabel);

    if (!cleanLabel) {
      setError("Please enter a field name.");
      return;
    }

    if (!fieldKey) {
      setError("Please enter a field name containing letters or numbers.");
      return;
    }

    if (!cleanSection) {
      setError("Please enter a section name.");
      return;
    }

    let optionsJson: EmployeeFieldOption[] | null = null;

    if (fieldType === "SELECT" || fieldType === "MULTISELECT") {
      const validOptions = options
        .map((option) => {
          const cleanLabel = option.label.trim();

          return {
            label: cleanLabel,
            value: generateOptionValue(cleanLabel),
          };
        })
        .filter((option) => option.label && option.value);

      if (validOptions.length < 2) {
        setError("Please add at least two options.");
        return;
      }

      const uniqueValues = new Set(validOptions.map((option) => option.value));

      if (uniqueValues.size !== validOptions.length) {
        setError("Duplicate options are not allowed.");
        return;
      }

      optionsJson = validOptions;
    }

    const payload: EmployeeFieldDefinitionPayload = {
      field_key: fieldKey,
      label: cleanLabel,
      section: cleanSection,
      description: description.trim() || null,
      field_type: fieldType,
      is_required: required,
      is_active: true,
      display_order: definitions.length + 1,
      options_json: optionsJson,
      validation_json: null,
      is_searchable: false,
    };

    setSaving(true);
    setError("");

    try {
      await createEmployeeFieldDefinition(companyId, payload);
      await onRefresh();

      setShowModal(false);
      resetModal();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create custom field.",
      );
    } finally {
      setSaving(false);
    }
  }

  function renderField(field: EmployeeFieldDefinition) {
    const value = values[field.field_key];
    const inputClass = getInputClass();
    const fieldOptions = getCustomFieldOptions(field.options_json);

    const fieldLabel = (
      <label className="mb-1.5 block text-xs font-medium text-slate-700">
        {field.label}
        {field.is_required && <span className="ml-1 text-red-500">*</span>}
      </label>
    );

    const descriptionText = field.description && (
      <p className="mt-1 text-[11px] text-slate-500">{field.description}</p>
    );

    switch (field.field_type) {
      case "TEXT":
      case "EMAIL":
      case "PHONE":
        return (
          <div key={field.id}>
            {fieldLabel}
            <input
              type={
                field.field_type === "EMAIL"
                  ? "email"
                  : field.field_type === "PHONE"
                    ? "tel"
                    : "text"
              }
              value={typeof value === "string" ? value : ""}
              onChange={(event) =>
                updateValue(field.field_key, event.target.value)
              }
              required={field.is_required}
              className={inputClass}
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
            {descriptionText}
          </div>
        );

      case "TEXTAREA":
        return (
          <div key={field.id}>
            {fieldLabel}
            <textarea
              rows={3}
              value={typeof value === "string" ? value : ""}
              onChange={(event) =>
                updateValue(field.field_key, event.target.value)
              }
              required={field.is_required}
              className={`${inputClass} resize-y`}
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
            {descriptionText}
          </div>
        );

      case "NUMBER":
        return (
          <div key={field.id}>
            {fieldLabel}
            <input
              type="number"
              value={
                typeof value === "number" || typeof value === "string"
                  ? value
                  : ""
              }
              onChange={(event) => {
                const inputValue = event.target.value;
                updateValue(
                  field.field_key,
                  inputValue === "" ? "" : Number(inputValue),
                );
              }}
              required={field.is_required}
              className={inputClass}
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
            {descriptionText}
          </div>
        );

      case "DATE":
        return (
          <div key={field.id}>
            {fieldLabel}
            <input
              type="date"
              value={typeof value === "string" ? value : ""}
              onChange={(event) =>
                updateValue(field.field_key, event.target.value)
              }
              required={field.is_required}
              className={inputClass}
            />
            {descriptionText}
          </div>
        );

      case "BOOLEAN":
        return (
          <div key={field.id}>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={value === true}
                onChange={(event) =>
                  updateValue(field.field_key, event.target.checked)
                }
                className="h-4 w-4 rounded border-slate-300 accent-[var(--brand-color)]"
              />
              <span>
                {field.label}
                {field.is_required && (
                  <span className="ml-1 text-red-500">*</span>
                )}
              </span>
            </label>
            {descriptionText}
          </div>
        );

      case "SELECT":
        return (
          <div key={field.id}>
            {fieldLabel}
            <select
              value={value == null ? "" : String(value)}
              onChange={(event) => {
                const selectedOption = fieldOptions.find(
                  (option) => String(option.value) === event.target.value,
                );

                updateValue(field.field_key, selectedOption?.value ?? "");
              }}
              required={field.is_required}
              className={inputClass}
            >
              <option value="">Select {field.label.toLowerCase()}</option>
              {fieldOptions.map((option, index) => (
                <option
                  key={`${String(option.value)}-${index}`}
                  value={String(option.value)}
                >
                  {option.label}
                </option>
              ))}
            </select>
            {descriptionText}
          </div>
        );

      case "MULTISELECT": {
        const selectedValues = Array.isArray(value) ? value : [];

        return (
          <div key={field.id}>
            {fieldLabel}
            <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
              {fieldOptions.map((option, index) => {
                const checked = selectedValues.some(
                  (selected) =>
                    typeof selected === typeof option.value &&
                    selected === option.value,
                );

                return (
                  <label
                    key={`${String(option.value)}-${index}`}
                    className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        const nextValues = event.target.checked
                          ? [...selectedValues, option.value]
                          : selectedValues.filter(
                              (selected) =>
                                !(
                                  typeof selected === typeof option.value &&
                                  selected === option.value
                                ),
                            );

                        updateValue(field.field_key, nextValues);
                      }}
                      className="h-4 w-4 rounded border-slate-300 accent-[var(--brand-color)]"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
            {descriptionText}
          </div>
        );
      }

      default:
        return null;
    }
  }

  const groupedFields = definitions.reduce<
    Record<string, EmployeeFieldDefinition[]>
  >((groups, field) => {
    const group = field.section?.trim() || "Additional Details";
    if (!groups[group]) groups[group] = [];
    groups[group].push(field);
    return groups;
  }, {});

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Custom Employee Fields
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Add company-specific information to employee profiles.
            </p>
          </div>

          <button
            type="button"
            disabled={!companyId || loading}
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-color)] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="text-base leading-none">+</span>
            Add Custom Field
          </button>
        </div>

        {loading ? (
          <p className="text-xs text-slate-500">
            Loading custom employee fields...
          </p>
        ) : definitions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No custom fields added yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Create fields for additional company-specific employee details.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {Object.entries(groupedFields).map(([group, fields]) => (
              <div key={group}>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {group}
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {fields.map(renderField)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Add Custom Employee Field
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  This field will be available for employees in this company.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Field Name <span className="text-red-500">*</span>
                </label>
                <input
                  value={label}
                  onChange={(event) => setLabel(event.target.value)}
                  className={getInputClass()}
                  placeholder="e.g. Blood Group"
                  maxLength={150}
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Field key:{" "}
                  {generateFieldKey(label) || "Generated automatically"}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Section Name <span className="text-red-500">*</span>
                </label>
                <input
                  value={section}
                  onChange={(event) => setSection(event.target.value)}
                  className={getInputClass()}
                  placeholder="Additional Information"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className={`${getInputClass()} resize-y`}
                  placeholder="Optional help text for employees"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Field Type
                </label>
                <select
                  value={fieldType}
                  onChange={(event) =>
                    setFieldType(event.target.value as EmployeeFieldType)
                  }
                  className={getInputClass()}
                >
                  {FIELD_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {(fieldType === "SELECT" || fieldType === "MULTISELECT") && (
                <div className="rounded-lg border border-slate-200 p-3">
                  <div className="mb-3">
                    <h4 className="text-xs font-semibold text-slate-800">
                      Dropdown Options
                    </h4>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Add the choices employees can select.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {options.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          value={option.label}
                          onChange={(event) => {
                            const next = [...options];

                            next[index] = {
                              label: event.target.value,
                            };

                            setOptions(next);
                          }}
                          className={getInputClass()}
                          placeholder={`Enter option ${index + 1}`}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setOptions((current) =>
                              current.filter((_, i) => i !== index),
                            )
                          }
                          disabled={options.length <= 1}
                          className="rounded-lg px-2 py-2 text-lg text-red-500 hover:bg-red-50 disabled:opacity-30"
                          aria-label="Remove option"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setOptions((current) => [...current, { label: "" }])
                    }
                    className="mt-3 text-xs font-semibold text-[var(--brand-color)] hover:underline"
                  >
                    + Add option
                  </button>
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={required}
                  onChange={(event) => setRequired(event.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-color)]"
                />
                <span className="text-sm text-slate-700">Required field</span>
              </label>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCreateField}
                disabled={saving || !companyId}
                className="rounded-lg bg-[var(--brand-color)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Create Field"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
