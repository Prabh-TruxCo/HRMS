
"use client";

import type { EmployeeForm } from "./employeeForm.types";

type EmergencyContactSectionProps = {
  form: EmployeeForm;
  updateField: <K extends keyof EmployeeForm>(
    field: K,
    value: EmployeeForm[K]
  ) => void;
};

export default function EmergencyContactSection({
  form,
  updateField,
}: EmergencyContactSectionProps) {
  const contacts = form.emergency_contacts ?? [];

  const updateContact = (
    index: number,
    field: string,
    value: string | number | boolean
  ) => {
    const updated = contacts.map((contact, i) =>
      i === index ? { ...contact, [field]: value } : contact
    );

    updateField("emergency_contacts", updated);
  };

  const addContact = () => {
    updateField("emergency_contacts", [
      ...contacts,
      {
        name: "",
        relationship: "",
        phone: "",
        alternate_phone: "",
        email: "",
        priority: contacts.length + 1,
        is_primary: contacts.length === 0,
        effective_from: "",
        effective_to: "",
        is_active: true,
      },
    ]);
  };

  const removeContact = (index: number) => {
    updateField(
      "emergency_contacts",
      contacts.filter((_, i) => i !== index)
    );
  };

  const setPrimary = (index: number) => {
    updateField(
      "emergency_contacts",
      contacts.map((contact, i) => ({
        ...contact,
        is_primary: i === index,
      }))
    );
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">
            Emergency Contacts
          </h3>
          <p className="text-sm text-gray-500">
            Add people to contact in case of an emergency.
          </p>
        </div>

        <button
          type="button"
          onClick={addContact}
          className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50"
        >
          + Add Contact
        </button>
      </div>

      {contacts.length === 0 && (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-gray-500">
          No emergency contacts added yet.
        </div>
      )}

      {contacts.map((contact, index) => (
        <div
          key={index}
          className="space-y-4 rounded-xl border p-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">
              Contact {index + 1}
            </h4>

            <button
              type="button"
              onClick={() => removeContact(index)}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Full Name
              </label>
              <input
                type="text"
                value={contact.name}
                onChange={(e) =>
                  updateContact(index, "name", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Enter contact name"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Relationship
              </label>
              <input
                type="text"
                value={contact.relationship}
                onChange={(e) =>
                  updateContact(index, "relationship", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="e.g. Father, Spouse, Friend"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Phone Number
              </label>
              <input
                type="tel"
                value={contact.phone}
                onChange={(e) =>
                  updateContact(index, "phone", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Alternate Phone
              </label>
              <input
                type="tel"
                value={contact.alternate_phone ?? ""}
                onChange={(e) =>
                  updateContact(index, "alternate_phone", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Optional alternate number"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Email
              </label>
              <input
                type="email"
                value={contact.email ?? ""}
                onChange={(e) =>
                  updateContact(index, "email", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="Optional email address"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Priority
              </label>
              <input
                type="number"
                min={1}
                value={contact.priority}
                onChange={(e) =>
                  updateContact(
                    index,
                    "priority",
                    Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Effective From
              </label>
              <input
                type="date"
                value={contact.effective_from ?? ""}
                onChange={(e) =>
                  updateContact(index, "effective_from", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Effective To
              </label>
              <input
                type="date"
                value={contact.effective_to ?? ""}
                onChange={(e) =>
                  updateContact(index, "effective_to", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={contact.is_primary}
                onChange={() => setPrimary(index)}
              />
              Primary emergency contact
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={contact.is_active}
                onChange={(e) =>
                  updateContact(index, "is_active", e.target.checked)
                }
              />
              Active
            </label>
          </div>
        </div>
      ))}
    </section>
  );
}
