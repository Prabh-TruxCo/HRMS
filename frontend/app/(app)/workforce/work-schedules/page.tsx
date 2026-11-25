
"use client";

import { useState } from "react";
import {
  CalendarDays,
  Plus,
  Clock,
  Settings2,
  ChevronRight,
} from "lucide-react";

type Schedule = {
  id: number;
  name: string;
  description: string;
  workingDays: number;
  pattern: string;
  status: "Active" | "Inactive";
};

export default function WorkSchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [days, setDays] = useState([
    { label: "Monday", short: "Mon", enabled: true },
    { label: "Tuesday", short: "Tue", enabled: true },
    { label: "Wednesday", short: "Wed", enabled: true },
    { label: "Thursday", short: "Thu", enabled: true },
    { label: "Friday", short: "Fri", enabled: true },
    { label: "Saturday", short: "Sat", enabled: false },
    { label: "Sunday", short: "Sun", enabled: false },
  ]);

  const toggleDay = (index: number) => {
    setDays((prev) =>
      prev.map((day, i) =>
        i === index ? { ...day, enabled: !day.enabled } : day
      )
    );
  };

  const saveSchedule = () => {
    if (!name.trim()) return;

    const newSchedule: Schedule = {
      id: Date.now(),
      name,
      description,
      workingDays: days.filter((d) => d.enabled).length,
      pattern: days
        .filter((d) => d.enabled)
        .map((d) => d.short)
        .join(", "),
      status: "Active",
    };

    setSchedules((prev) => [...prev, newSchedule]);
    setName("");
    setDescription("");
    setShowCreate(false);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            Workforce <ChevronRight size={14} /> Work Schedules
          </div>

          <h1 className="mt-2 text-2xl font-semibold text-[#181830]">
            Work Schedules
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Define working days and scheduling policies for your organization.
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-[#181830] px-4 py-2.5 text-white hover:bg-[#292947]"
        >
          <Plus size={18} />
          Create Schedule
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#181830]/5 p-3">
              <CalendarDays className="text-[#181830]" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Schedules</p>
              <h2 className="text-2xl font-semibold">{schedules.length}</h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#D1BB8A]/20 p-3">
              <Clock className="text-[#927644]" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Schedule Types</p>
              <h2 className="text-2xl font-semibold">
                {schedules.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gray-100 p-3">
              <Settings2 className="text-gray-700" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Schedules</p>
              <h2 className="text-2xl font-semibold">
                {schedules.filter((s) => s.status === "Active").length}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule List */}
      <div className="rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-[#181830]">
            Schedule Policies
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Organization work patterns and weekly schedules.
          </p>
        </div>

        {schedules.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="rounded-2xl bg-[#181830]/5 p-4">
              <CalendarDays size={32} className="text-[#181830]" />
            </div>

            <h3 className="mt-4 font-semibold text-gray-800">
              No work schedules created
            </h3>

            <p className="mt-2 max-w-md text-sm text-gray-500">
              Create a schedule policy to define the weekly working
              days and rules your employees follow.
            </p>

            <button
              onClick={() => setShowCreate(true)}
              className="mt-5 rounded-xl border border-[#181830] px-4 py-2 text-sm font-medium text-[#181830] hover:bg-[#181830]/5"
            >
              Create your first schedule
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {schedules.map((schedule) => (
              <div
                key={schedule.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="font-medium text-[#181830]">
                    {schedule.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {schedule.description || "No description"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {schedule.pattern.split(", ").map((day) => (
                      <span
                        key={day}
                        className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-500">
                    {schedule.workingDays} working days
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    {schedule.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Schedule Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="border-b border-gray-100 p-6">
              <h2 className="text-xl font-semibold text-[#181830]">
                Create Work Schedule
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Define the basic weekly work pattern.
              </p>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Schedule Name *
                </label>

                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Standard Office Schedule"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#181830]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe this schedule..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#181830]"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-gray-700">
                  Weekly Working Days
                </label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {days.map((day, index) => (
                    <button
                      key={day.short}
                      type="button"
                      onClick={() => toggleDay(index)}
                      className={`rounded-xl border p-3 text-sm transition ${
                        day.enabled
                          ? "border-[#181830] bg-[#181830] text-white"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {day.label}
                      <div className="mt-1 text-xs opacity-75">
                        {day.enabled ? "Working day" : "Off day"}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm font-medium text-gray-700">
                  Weekly pattern preview
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {days.map((day) => (
                    <span
                      key={day.short}
                      className={`rounded-lg px-3 py-2 text-xs font-medium ${
                        day.enabled
                          ? "bg-[#D1BB8A]/30 text-[#181830]"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {day.short}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-sm text-gray-500">
                  {days.filter((d) => d.enabled).length} working days per week
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 p-6">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={saveSchedule}
                disabled={
                  !name.trim() || days.every((d) => !d.enabled)
                }
                className="rounded-xl bg-[#181830] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292947] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Create Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
