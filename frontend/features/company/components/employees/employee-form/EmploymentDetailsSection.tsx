import { EmployeeFormField as Field, inputClass } from "./EmployeeFormField";

type EmploymentDetails = {
  joining_date: string;
  probation_end_date: string;
  confirmation_date: string;
  employment_end_date: string;
  employment_status: string;
  is_active: boolean;
  scheduling_type: string;
  default_shift_id: string;
  weekly_schedule_pattern: string;
};

type ShiftOption = {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
};

type EmploymentDetailsSectionProps = {
  form: EmploymentDetails;
  updateField: (key: keyof EmploymentDetails, value: string | boolean) => void;
  statuses: string[];
  prettyStatus: (value: string) => string;
  shifts: ShiftOption[];
};

type WeeklySchedulePattern = Record<string, "WORKING" | "OFF">;

const DEFAULT_WEEKLY_PATTERN: WeeklySchedulePattern = {
  Monday: "WORKING",
  Tuesday: "WORKING",
  Wednesday: "WORKING",
  Thursday: "WORKING",
  Friday: "WORKING",
  "1st Saturday": "WORKING",
  "2nd Saturday": "OFF",
  "3rd Saturday": "WORKING",
  "4th Saturday": "OFF",
  "5th Saturday": "WORKING",
  Sunday: "OFF",
};

const WEEKLY_PATTERN_GROUPS = [
  {
    title: "Weekdays",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  },
  {
    title: "Saturdays",
    days: [
      "1st Saturday",
      "2nd Saturday",
      "3rd Saturday",
      "4th Saturday",
      "5th Saturday",
    ],
  },
  {
    title: "Sunday",
    days: ["Sunday"],
  },
];

function getWeeklyPattern(value: string): WeeklySchedulePattern {
  try {
    const parsed = JSON.parse(value);

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return {
        ...DEFAULT_WEEKLY_PATTERN,
        ...parsed,
      };
    }
  } catch {
    // Use the default pattern when stored data is invalid.
  }

  return { ...DEFAULT_WEEKLY_PATTERN };
}

export default function EmploymentDetailsSection({
  form,
  updateField,
  statuses,
  prettyStatus,
  shifts,
}: EmploymentDetailsSectionProps) {
  const weeklyPattern = getWeeklyPattern(form.weekly_schedule_pattern);

  const toggleDay = (day: string) => {
    const updatedPattern = {
      ...weeklyPattern,
      [day]: weeklyPattern[day] === "WORKING" ? "OFF" : "WORKING",
    };

    updateField("weekly_schedule_pattern", JSON.stringify(updatedPattern));
  };

  return (
    <>
      <section>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Employment Information
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Joining Date">
            <input
              type="date"
              value={form.joining_date}
              onChange={(e) => updateField("joining_date", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Employment Status">
            <select
              required
              value={form.employment_status}
              onChange={(e) => updateField("employment_status", e.target.value)}
              className={inputClass}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {prettyStatus(status)}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Record Status">
            <select
              value={String(form.is_active)}
              onChange={(e) =>
                updateField("is_active", e.target.value === "true")
              }
              className={inputClass}
            >
              <option value="true">Enabled</option>
              <option value="false">Disabled</option>
            </select>
          </Field>
        </div>
      </section>

      <section>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Employment Timeline
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Probation End Date">
            <input
              type="date"
              value={form.probation_end_date}
              onChange={(e) =>
                updateField("probation_end_date", e.target.value)
              }
              className={inputClass}
            />
          </Field>

          <Field label="Confirmation Date">
            <input
              type="date"
              value={form.confirmation_date}
              onChange={(e) => updateField("confirmation_date", e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Employment End Date">
            <input
              type="date"
              value={form.employment_end_date}
              onChange={(e) =>
                updateField("employment_end_date", e.target.value)
              }
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <section>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Workforce Scheduling
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Scheduling Type">
            <select
              required
              value={form.scheduling_type}
              onChange={(e) => {
                updateField("scheduling_type", e.target.value);

                if (e.target.value === "ROSTER_BASED") {
                  updateField("default_shift_id", "");
                }
              }}
              className={inputClass}
            >
              <option value="">Select Scheduling Type</option>
              <option value="FIXED">Fixed Schedule</option>
              <option value="ROSTER_BASED">Roster Based</option>
            </select>
          </Field>

          {form.scheduling_type === "FIXED" && (
            <Field label="Default Shift">
              <select
                required
                value={form.default_shift_id}
                onChange={(e) =>
                  updateField("default_shift_id", e.target.value)
                }
                className={inputClass}
              >
                <option value="">Select Shift</option>

                {shifts.map((shift) => (
                  <option key={shift.id} value={String(shift.id)}>
                    {shift.name} ({shift.start_time} - {shift.end_time})
                  </option>
                ))}
              </select>
            </Field>
          )}
        </div>

        {form.scheduling_type === "FIXED" && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-4">
              <h5 className="text-sm font-semibold text-slate-800">
                Weekly Work Schedule
              </h5>
              <p className="mt-1 text-xs text-slate-500">
                Select which days this employee works and which days are weekly
                offs.
              </p>
            </div>

            <div className="space-y-5">
              {WEEKLY_PATTERN_GROUPS.map((group) => (
                <div key={group.title}>
                  <h6 className="mb-3 text-xs font-semibold text-slate-600">
                    {group.title}
                  </h6>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {group.days.map((day) => {
                      const isWorking = weeklyPattern[day] === "WORKING";

                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                            isWorking
                              ? "border-emerald-200 bg-emerald-50"
                              : "border-amber-200 bg-amber-50"
                          }`}
                        >
                          <span className="text-sm font-medium text-slate-700">
                            {day}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isWorking
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {isWorking ? "Working" : "Off"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Working Day
              </span>

              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Weekly Off
              </span>
            </div>
          </div>
        )}

        {form.scheduling_type === "ROSTER_BASED" && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-800">
              Roster Based Scheduling
            </p>
            <p className="mt-1 text-sm text-amber-700">
              Shifts and weekly offs will be managed through Workforce Roster
              Management.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
