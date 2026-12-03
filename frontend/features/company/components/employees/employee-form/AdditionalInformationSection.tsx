"use client";

import type { EmployeeForm } from "./employeeForm.types";
import CustomEmployeeFieldsSection from "./CustomEmployeeFieldsSection";
import { EmployeeFieldDefinition } from "@/features/company/services/employeeService";

type Props = {
  form: EmployeeForm;
  updateField: <K extends keyof EmployeeForm>(
    key: K,
    value: EmployeeForm[K],
  ) => void;
  customFieldDefinitions: EmployeeFieldDefinition[];
  customFieldsLoading: boolean;
  companyId: number | null;
  onRefreshCustomFields: () => Promise<void>;
};

export default function AdditionalInformationSection({
  form,
  updateField,
  customFieldDefinitions,
  customFieldsLoading,
  companyId,
  onRefreshCustomFields,
}: Props) {
  return (
    <div className="space-y-5">
      <CustomEmployeeFieldsSection
        definitions={customFieldDefinitions}
        values={form.custom_fields ?? {}}
        loading={customFieldsLoading}
        companyId={companyId}
        onRefresh={onRefreshCustomFields}
        onChange={(values) => updateField("custom_fields", values)}
      />

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Employee Notes
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Add any additional information or remarks related to this employee.
          </p>
        </div>

        <textarea
          rows={4}
          value={form.notes}
          onChange={(event) => updateField("notes", event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[var(--brand-color)] focus:ring-2 focus:ring-[var(--brand-color-soft)]"
          placeholder="Enter employee notes (optional)..."
        />
      </section>
    </div>
  );
}
