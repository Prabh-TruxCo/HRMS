"use client";

import type { EmployeeForm } from "./employeeForm.types";

type EmergencyContact = EmployeeForm["emergency_contacts"][number];

type EmergencyContactSectionProps = {
  form: EmployeeForm;
  updateField: <K extends keyof EmployeeForm>(
    field: K,
    value: EmployeeForm[K],
  ) => void;
};

const RELATIONSHIPS = [
  "Spouse",
  "Father",
  "Mother",
  "Son",
  "Daughter",
  "Brother",
  "Sister",
  "Parent",
  "Child",
  "Guardian",
  "Friend",
  "Relative",
  "Other",
];

const phonePattern = "^\\+?[0-9\\s()\\-]{7,20}$";

export default function EmergencyContactSection({
  form,
  updateField,
}: EmergencyContactSectionProps) {
  const contacts = form.emergency_contacts ?? [];

  const updateContact = <K extends keyof EmergencyContact>(
    index: number,
    field: K,
    value: EmergencyContact[K],
  ) => {
    const updated = contacts.map((contact, i) =>
      i === index ? { ...contact, [field]: value } : contact,
    );

    updateField("emergency_contacts", updated);
  };

  const addContact = () => {
    const hasActivePrimary = contacts.some(
      (contact) => contact.is_active && contact.is_primary,
    );

    const newContact: EmergencyContact = {
      name: "",
      relationship: "",
      phone: "",
      alternate_phone: "",
      email: "",
      priority: contacts.length + 1,
      is_primary: !hasActivePrimary,
      effective_from: "",
      effective_to: "",
      is_active: true,
    };

    updateField("emergency_contacts", [...contacts, newContact]);
  };

  const removeContact = (index: number) => {
    const removedContact = contacts[index];

    const remaining = contacts
      .filter((_, i) => i !== index)
      .map((contact, i) => ({
        ...contact,
        priority: i + 1,
      }));

    if (removedContact?.is_primary) {
      const nextPrimaryIndex = remaining.findIndex(
        (contact) => contact.is_active,
      );

      if (nextPrimaryIndex !== -1) {
        remaining[nextPrimaryIndex] = {
          ...remaining[nextPrimaryIndex],
          is_primary: true,
        };
      }
    }

    updateField("emergency_contacts", remaining);
  };

  const setPrimary = (index: number) => {
    if (!contacts[index]?.is_active) return;

    updateField(
      "emergency_contacts",
      contacts.map((contact, i) => ({
        ...contact,
        is_primary: i === index,
      })),
    );
  };

  const setActive = (index: number, isActive: boolean) => {
    const updated = contacts.map((contact, i) => ({
      ...contact,
      is_active: i === index ? isActive : contact.is_active,
    }));

    if (!isActive && contacts[index].is_primary) {
      const nextPrimaryIndex = updated.findIndex(
        (contact, i) => i !== index && contact.is_active,
      );

      updated.forEach((contact, i) => {
        contact.is_primary = i === nextPrimaryIndex;
      });
    }

    if (
      isActive &&
      !contacts.some((contact) => contact.is_active && contact.is_primary)
    ) {
      updated[index].is_primary = true;
    }

    updateField("emergency_contacts", updated);
  };

  const updatePriority = (index: number, value: number) => {
    if (!Number.isInteger(value) || value < 1 || value > contacts.length) {
      return;
    }

    const oldPriority = contacts[index].priority;

    const updated = contacts.map((contact, i) => {
      if (i === index) {
        return { ...contact, priority: value };
      }

      if (contact.priority === value) {
        return { ...contact, priority: oldPriority };
      }

      return contact;
    });

    updateField("emergency_contacts", updated);
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Emergency Contacts
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Add people to contact in case of an emergency.
          </p>
        </div>

        <button
          type="button"
          onClick={addContact}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <span className="mr-2 text-base">+</span>
          Add Contact
        </button>
      </div>

      {/* Empty State */}
      {contacts.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-6 w-6 text-slate-500"
            >
              <path d="M12 8v4m0 4h.01M4.93 19h14.14a1.5 1.5 0 0 0 1.3-2.25L13.3 4.5a1.5 1.5 0 0 0-2.6 0L3.63 16.75A1.5 1.5 0 0 0 4.93 19Z" />
            </svg>
          </div>

          <p className="text-sm font-medium text-slate-700">
            No emergency contacts added
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add at least one person who can be contacted in an emergency.
          </p>
        </div>
      )}

      {/* Contact Cards */}
      {contacts.map((contact, index) => {
        const dateError =
          contact.effective_from &&
          contact.effective_to &&
          contact.effective_to < contact.effective_from;

        return (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            {/* Card Header */}
            <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-semibold text-slate-800">
                  Contact {index + 1}
                </h4>

                {contact.is_primary && contact.is_active && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                    Primary Contact
                  </span>
                )}

                {!contact.is_active && (
                  <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Inactive
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeContact(index)}
                className="text-left text-xs font-medium text-red-600 transition hover:text-red-700"
              >
                Remove Contact
              </button>
            </div>

            <div className="space-y-5 p-4">
              {/* Contact Information */}
              <div>
                <h5 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Contact Information
                </h5>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Full Name <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={contact.name}
                      onChange={(e) =>
                        updateContact(index, "name", e.target.value)
                      }
                      className={inputClass}
                      placeholder="Enter contact name"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Relationship <span className="text-red-500">*</span>
                    </label>

                    <select
                      required
                      value={contact.relationship}
                      onChange={(e) =>
                        updateContact(index, "relationship", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">Select relationship</option>

                      {RELATIONSHIPS.map((relationship) => (
                        <option key={relationship} value={relationship}>
                          {relationship}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Phone Number <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="tel"
                      required
                      maxLength={20}
                      pattern={phonePattern}
                      title="Enter a valid phone number. You can include country code, spaces, +, hyphens and brackets."
                      value={contact.phone}
                      onChange={(e) =>
                        updateContact(index, "phone", e.target.value)
                      }
                      className={inputClass}
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Alternate Phone</label>

                    <input
                      type="tel"
                      maxLength={20}
                      pattern={phonePattern}
                      title="Enter a valid phone number."
                      value={contact.alternate_phone ?? ""}
                      onChange={(e) =>
                        updateContact(index, "alternate_phone", e.target.value)
                      }
                      className={inputClass}
                      placeholder="Optional alternate number"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email Address</label>

                    <input
                      type="email"
                      maxLength={254}
                      value={contact.email ?? ""}
                      onChange={(e) =>
                        updateContact(index, "email", e.target.value)
                      }
                      className={inputClass}
                      placeholder="example@email.com"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Contact Priority</label>

                    <select
                      value={contact.priority}
                      onChange={(e) =>
                        updatePriority(index, Number(e.target.value))
                      }
                      className={inputClass}
                    >
                      {contacts.map((_, i) => (
                        <option key={i} value={i + 1}>
                          Priority {i + 1}
                        </option>
                      ))}
                    </select>

                    <p className="mt-1 text-xs text-slate-400">
                      Determines the order in which contacts should be
                      approached.
                    </p>
                  </div>
                </div>
              </div>

              {/* Validity */}
              <div className="border-t border-slate-100 pt-4">
                <h5 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Contact Validity
                </h5>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Effective From</label>

                    <input
                      type="date"
                      value={contact.effective_from ?? ""}
                      max={contact.effective_to || undefined}
                      onChange={(e) =>
                        updateContact(index, "effective_from", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Effective To</label>

                    <input
                      type="date"
                      value={contact.effective_to ?? ""}
                      min={contact.effective_from || undefined}
                      onChange={(e) =>
                        updateContact(index, "effective_to", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                {dateError && (
                  <p className="mt-2 text-xs text-red-600">
                    Effective To cannot be earlier than Effective From.
                  </p>
                )}

                <p className="mt-2 text-xs text-slate-400">
                  Leave the dates empty if this contact has no fixed validity
                  period.
                </p>
              </div>

              {/* Contact Settings */}
              <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={contact.is_primary}
                    disabled={!contact.is_active}
                    onChange={() => setPrimary(index)}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-800"
                  />
                  Primary emergency contact
                </label>

                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={contact.is_active}
                    onChange={(e) => setActive(index, e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-800"
                  />
                  Active contact
                </label>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
