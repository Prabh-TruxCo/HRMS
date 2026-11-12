
"use client";

import type { EmployeeForm } from "./employeeForm.types";

type AddressSectionProps = {
  form: EmployeeForm;
  updateField: <K extends keyof EmployeeForm>(
    field: K,
    value: EmployeeForm[K]
  ) => void;
};

const ADDRESS_TYPES = [
  { value: "PERMANENT", label: "Permanent" },
  { value: "CORRESPONDENCE", label: "Correspondence" },
  { value: "TEMPORARY", label: "Temporary" },
  { value: "OTHER", label: "Other" },
] as const;

export default function AddressSection({
  form,
  updateField,
}: AddressSectionProps) {
  const addresses = form.addresses ?? [];

  const updateAddress = (
    index: number,
    field: string,
    value: string | boolean
  ) => {
    const updated = addresses.map((address, i) =>
      i === index ? { ...address, [field]: value } : address
    );

    updateField("addresses", updated);
  };

  const addAddress = () => {
    updateField("addresses", [
      ...addresses,
      {
        address_type: "PERMANENT",
        address_line_1: "",
        address_line_2: "",
        city: "",
        state: "",
        country: "India",
        postal_code: "",
        is_primary: addresses.length === 0,
        effective_from: "",
        effective_to: "",
        is_active: true,
      },
    ]);
  };

  const removeAddress = (index: number) => {
    updateField(
      "addresses",
      addresses.filter((_, i) => i !== index)
    );
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Addresses</h3>
          <p className="text-sm text-gray-500">
            Add permanent, correspondence or temporary addresses.
          </p>
        </div>

        <button
          type="button"
          onClick={addAddress}
          className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50"
        >
          + Add Address
        </button>
      </div>

      {addresses.length === 0 && (
        <div className="rounded-lg border border-dashed p-5 text-center text-sm text-gray-500">
          No addresses added yet.
        </div>
      )}

      {addresses.map((address, index) => (
        <div
          key={index}
          className="space-y-4 rounded-xl border p-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Address {index + 1}</h4>

            <button
              type="button"
              onClick={() => removeAddress(index)}
              className="text-sm text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span>Address Type</span>
              <select
                value={address.address_type}
                onChange={(e) =>
                  updateAddress(index, "address_type", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              >
                {ADDRESS_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={address.is_primary}
                onChange={(e) =>
                  updateField(
                    "addresses",
                    addresses.map((item, i) => ({
                      ...item,
                      is_primary: i === index ? e.target.checked : false,
                    }))
                  )
                }
              />
              Primary address
            </label>

            <label className="space-y-1 text-sm md:col-span-2">
              <span>Address Line 1</span>
              <input
                value={address.address_line_1}
                onChange={(e) =>
                  updateAddress(index, "address_line_1", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>

            <label className="space-y-1 text-sm md:col-span-2">
              <span>Address Line 2</span>
              <input
                value={address.address_line_2}
                onChange={(e) =>
                  updateAddress(index, "address_line_2", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span>City</span>
              <input
                value={address.city}
                onChange={(e) =>
                  updateAddress(index, "city", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span>State</span>
              <input
                value={address.state}
                onChange={(e) =>
                  updateAddress(index, "state", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span>Country</span>
              <input
                value={address.country}
                onChange={(e) =>
                  updateAddress(index, "country", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span>Postal Code</span>
              <input
                value={address.postal_code}
                onChange={(e) =>
                  updateAddress(index, "postal_code", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span>Effective From</span>
              <input
                type="date"
                value={address.effective_from}
                onChange={(e) =>
                  updateAddress(index, "effective_from", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span>Effective To</span>
              <input
                type="date"
                value={address.effective_to}
                onChange={(e) =>
                  updateAddress(index, "effective_to", e.target.value)
                }
                className="w-full rounded-lg border p-2"
              />
            </label>
          </div>
        </div>
      ))}
    </section>
  );
}
