"use client";

import { Country, State, City } from "country-state-city";
import type { EmployeeForm } from "./employeeForm.types";
import { SearchableSelect } from "./SearchableSelect";
import { useState } from "react";

type AddressSectionProps = {
  form: EmployeeForm;
  updateField: <K extends keyof EmployeeForm>(
    field: K,
    value: EmployeeForm[K],
  ) => void;
};

const ADDRESS_TYPES = [
  { value: "PERMANENT", label: "Permanent" },
  { value: "CORRESPONDENCE", label: "Correspondence" },
  { value: "TEMPORARY", label: "Temporary" },
  { value: "OTHER", label: "Other" },
] as const;

const INPUT_CLASS =
  "w-full rounded-lg border bg-white p-2 text-sm outline-none focus:border-gray-500";

type LocationOption = {
  id: string;
  name: string;
};

const COUNTRIES: LocationOption[] = Country.getAllCountries()
  .map((country) => ({
    id: country.name,
    name: country.name,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const PAGE_SIZE = 50;

function createSearchOptions(options: LocationOption[]) {
  return async (query: string, page: number) => {
    const filtered = options.filter((option) =>
      option.name.toLowerCase().includes(query.trim().toLowerCase()),
    );

    const start = (page - 1) * PAGE_SIZE;
    const paginated = filtered.slice(start, start + PAGE_SIZE);

    return {
      options: paginated,
      hasMore: start + PAGE_SIZE < filtered.length,
    };
  };
}

function getCountryByName(name: string) {
  return Country.getAllCountries().find(
    (country) => country.name.toLowerCase() === name.toLowerCase(),
  );
}

function getStateOptions(countryName: string): LocationOption[] {
  const country = getCountryByName(countryName);

  if (!country) return [];

  return State.getStatesOfCountry(country.isoCode)
    .map((state) => ({
      id: state.name,
      name: state.name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function getCityOptions(
  countryName: string,
  stateName: string,
): LocationOption[] {
  const country = getCountryByName(countryName);

  if (!country || !stateName) return [];

  const state = State.getStatesOfCountry(country.isoCode).find(
    (item) => item.name.toLowerCase() === stateName.toLowerCase(),
  );

  if (!state) return [];

  return City.getCitiesOfState(country.isoCode, state.isoCode)
    .map((city) => ({
      id: city.name,
      name: city.name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export default function AddressSection({
  form,
  updateField,
}: AddressSectionProps) {
  const addresses = form.addresses ?? [];
  const [manualCityMode, setManualCityMode] = useState<Record<string, boolean>>(
    {},
  );
  const updateAddress = (
    index: number,
    field: string,
    value: string | boolean,
  ) => {
    const updated = addresses.map((address, i) =>
      i === index ? { ...address, [field]: value } : address,
    );

    updateField("addresses", updated);
  };

  const addAddress = () => {
    const hasActivePrimary = addresses.some(
      (address) => address.is_active && address.is_primary,
    );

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
        is_primary: !hasActivePrimary,
        effective_from: "",
        effective_to: "",
        is_active: true,
      },
    ]);
  };

  // Keep exactly one primary address whenever addresses exist.
  const setPrimaryAddress = (index: number) => {
    if (!addresses[index]?.is_active) return;

    updateField(
      "addresses",
      addresses.map((address, i) => ({
        ...address,
        is_primary: i === index,
      })),
    );
  };

  const toggleAddressActive = (index: number, isActive: boolean) => {
    const currentAddress = addresses[index];

    if (!currentAddress) return;

    const updated = addresses.map((address, i) => ({
      ...address,
      is_active: i === index ? isActive : address.is_active,
    }));

    if (!isActive && currentAddress.is_primary) {
      const nextPrimaryIndex = updated.findIndex(
        (address, i) => i !== index && address.is_active,
      );

      updated.forEach((address, i) => {
        address.is_primary = i === nextPrimaryIndex;
      });
    }

    if (
      isActive &&
      !updated.some((address) => address.is_active && address.is_primary)
    ) {
      updated[index].is_primary = true;
    }

    updateField("addresses", updated);
  };

  // If the primary address is removed, assign another address as primary.
  const removeAddress = (index: number) => {
    const removedAddress = addresses[index];

    const remaining = addresses.filter((_, i) => i !== index);

    if (remaining.length === 0) {
      updateField("addresses", []);
      return;
    }

    const hasActivePrimary = remaining.some(
      (address) => address.is_active && address.is_primary,
    );

    const nextPrimaryIndex = remaining.findIndex(
      (address) => address.is_active,
    );

    updateField(
      "addresses",
      remaining.map((address, i) => ({
        ...address,
        is_primary: hasActivePrimary
          ? address.is_active && address.is_primary
          : removedAddress?.is_primary && i === nextPrimaryIndex,
      })),
    );
  };

  const updateCountry = (index: number, country: string) => {
    updateField(
      "addresses",
      addresses.map((address, i) =>
        i === index ? { ...address, country, state: "", city: "" } : address,
      ),
    );
  };

  const updateState = (index: number, state: string) => {
    updateField(
      "addresses",
      addresses.map((address, i) =>
        i === index ? { ...address, state, city: "" } : address,
      ),
    );
  };

  const permanentAddress =
    addresses.find(
      (address) => address.address_type === "PERMANENT" && address.is_active,
    ) ?? addresses.find((address) => address.address_type === "PERMANENT");

  const ADDRESS_FIELDS_TO_COPY = [
    "address_line_1",
    "address_line_2",
    "city",
    "state",
    "country",
    "postal_code",
  ] as const;

  const isSameAsPermanent = (address: (typeof addresses)[number]) => {
    if (!permanentAddress) return false;

    return ADDRESS_FIELDS_TO_COPY.every(
      (field) => address[field] === permanentAddress[field],
    );
  };

  const copyPermanentAddress = (index: number) => {
    if (!permanentAddress) return;

    updateField(
      "addresses",
      addresses.map((address, i) =>
        i === index
          ? {
              ...address,
              address_line_1: permanentAddress.address_line_1,
              address_line_2: permanentAddress.address_line_2,
              city: permanentAddress.city,
              state: permanentAddress.state,
              country: permanentAddress.country,
              postal_code: permanentAddress.postal_code,
            }
          : address,
      ),
    );
  };
  const getAddressKey = (address: (typeof addresses)[number], index: number) =>
    String(address.id ?? `new-address-${index}`);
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

      {addresses.map((address, index) => {
        const stateOptions = getStateOptions(address.country);
        const cityOptions = getCityOptions(address.country, address.state);
        const addressKey = getAddressKey(address, index);
        const invalidEffectiveDates =
          !!address.effective_from &&
          !!address.effective_to &&
          address.effective_to < address.effective_from;

        return (
          <div key={index} className="space-y-4 rounded-xl border p-4">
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
                  className={INPUT_CLASS}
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
                  disabled={!address.is_active}
                  onChange={() => setPrimaryAddress(index)}
                />
                Primary address
              </label>
              {address.address_type === "CORRESPONDENCE" && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isSameAsPermanent(address)}
                    disabled={!permanentAddress}
                    onChange={(e) => {
                      if (e.target.checked) {
                        copyPermanentAddress(index);
                      }
                    }}
                  />
                  Same as Permanent Address
                </label>
              )}
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={address.is_active}
                  onChange={(e) => toggleAddressActive(index, e.target.checked)}
                />
                Active address
              </label>

              <label className="space-y-1 text-sm md:col-span-2">
                <span>
                  Address Line 1 <span className="text-red-500">*</span>
                </span>
                <input
                  required
                  maxLength={250}
                  value={address.address_line_1}
                  onChange={(e) =>
                    updateAddress(index, "address_line_1", e.target.value)
                  }
                  placeholder="House number, street name, building..."
                  className={INPUT_CLASS}
                />
              </label>

              <label className="space-y-1 text-sm md:col-span-2">
                <span>Address Line 2</span>
                <input
                  maxLength={250}
                  value={address.address_line_2}
                  onChange={(e) =>
                    updateAddress(index, "address_line_2", e.target.value)
                  }
                  placeholder="Area, landmark, locality..."
                  className={INPUT_CLASS}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Country</span>
                <SearchableSelect
                  value={address.country}
                  placeholder="Select country"
                  searchPlaceholder="Search countries..."
                  searchOptions={createSearchOptions(COUNTRIES)}
                  selectedOption={
                    COUNTRIES.find((item) => item.id === address.country) ??
                    null
                  }
                  onChange={(value) => updateCountry(index, value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>State</span>
                <SearchableSelect
                  value={address.state}
                  placeholder="Select state"
                  searchPlaceholder="Search states..."
                  disabled={!getCountryByName(address.country)}
                  searchOptions={createSearchOptions(stateOptions)}
                  selectedOption={
                    stateOptions.find((item) => item.id === address.state) ??
                    null
                  }
                  onChange={(value) => updateState(index, value)}
                />
              </label>

              <div className="space-y-1 text-sm">
                <label className="block">City</label>

                {manualCityMode[addressKey] ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={address.city}
                      onChange={(e) =>
                        updateAddress(index, "city", e.target.value)
                      }
                      placeholder="Enter city name"
                      maxLength={100}
                      className={INPUT_CLASS}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setManualCityMode((previous) => ({
                          ...previous,
                          [addressKey]: false,
                        }))
                      }
                      className="text-xs font-medium text-[var(--brand-color)] hover:underline"
                    >
                      Select from city list instead
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <SearchableSelect
                      value={address.city}
                      placeholder="Select city"
                      searchPlaceholder="Search cities..."
                      disabled={!cityOptions.length}
                      searchOptions={createSearchOptions(cityOptions)}
                      selectedOption={
                        cityOptions.find((item) => item.id === address.city) ??
                        null
                      }
                      onChange={(value) => updateAddress(index, "city", value)}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setManualCityMode((previous) => ({
                          ...previous,
                          [addressKey]: true,
                        }))
                      }
                      className="text-xs font-medium text-[var(--brand-color)] hover:underline"
                    >
                      Can&apos;t find your city? Enter manually
                    </button>
                  </div>
                )}
              </div>

              <label className="space-y-1 text-sm">
                <span>Postal Code</span>
                <input
                  value={address.postal_code}
                  onChange={(e) =>
                    updateAddress(index, "postal_code", e.target.value)
                  }
                  maxLength={20}
                  autoComplete="postal-code"
                  placeholder="Enter postal code"
                  className={INPUT_CLASS}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Effective From</span>
                <input
                  type="date"
                  value={address.effective_from}
                  max={address.effective_to || undefined}
                  aria-invalid={invalidEffectiveDates}
                  onChange={(e) =>
                    updateAddress(index, "effective_from", e.target.value)
                  }
                  className={INPUT_CLASS}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Effective To</span>
                <input
                  type="date"
                  value={address.effective_to}
                  min={address.effective_from || undefined}
                  aria-invalid={invalidEffectiveDates}
                  onChange={(e) =>
                    updateAddress(index, "effective_to", e.target.value)
                  }
                  className={INPUT_CLASS}
                />
              </label>

              {invalidEffectiveDates && (
                <p className="text-xs text-red-600 md:col-span-2">
                  Effective To cannot be earlier than Effective From.
                </p>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
