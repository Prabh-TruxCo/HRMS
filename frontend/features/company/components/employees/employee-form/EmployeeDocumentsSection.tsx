"use client";

import { useState } from "react";

export type EmployeeDocument = {
  id?: number;
  document_name: string;
  document_type: string;
  document_number: string;
  issue_date: string;
  expiry_date: string;
  description: string;
  file: File | null;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
};
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
type Props = {
  documents: EmployeeDocument[];
  onChange: (documents: EmployeeDocument[]) => void;
};

const EMPTY_DOCUMENT: EmployeeDocument = {
  document_name: "",
  document_type: "",
  document_number: "",
  issue_date: "",
  expiry_date: "",
  description: "",
  file: null,
  file_url: undefined,
  file_name: undefined,
  file_size: undefined,
};

export default function EmployeeDocumentsSection({
  documents,
  onChange,
}: Props) {
  const [error, setError] = useState<string | null>(null);

  function addDocument() {
    onChange([...documents, { ...EMPTY_DOCUMENT }]);
    setError(null);
  }

  function updateDocument(
    index: number,
    field: keyof EmployeeDocument,
    value: string | File | null
  ) {
    const updated = [...documents];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    onChange(updated);
  }

  function removeDocument(index: number) {
    onChange(documents.filter((_, i) => i !== index));
    setError(null);
  }

  function handleFileChange(index: number, file: File | undefined) {
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG and PNG files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size cannot exceed 5 MB.");
      return;
    }

    setError(null);
    updateDocument(index, "file", file);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-[#181830]">
            Employee Documents
          </h3>
          <p className="text-sm text-gray-500">
            Upload and manage employee-related documents.
          </p>
        </div>

        <button
          type="button"
          onClick={addDocument}
          className="rounded-lg bg-[#181830] px-4 py-2 text-sm font-medium text-white hover:bg-[#292947]"
        >
          + Add Document
        </button>
      </div>

      {documents.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
          <p className="font-medium text-gray-600">
            No documents added
          </p>
          <p className="mt-1 text-sm text-gray-400">
            Add employee documents such as identity proofs,
            offer letters or contracts.
          </p>
        </div>
      )}

      {documents.map((item, index) => (
        <div
          key={index}
          className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-gray-800">
              Document {index + 1}
            </h4>

            <button
              type="button"
              onClick={() => removeDocument(index)}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Document Name *
              </label>

              <input
                type="text"
                value={item.document_name}
                onChange={(e) =>
                  updateDocument(index, "document_name", e.target.value)
                }
                placeholder="e.g. Offer Letter"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#181830]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Document Type
              </label>

              <select
                value={item.document_type}
                onChange={(e) =>
                  updateDocument(index, "document_type", e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#181830]"
              >
                <option value="">Select type</option>
                <option value="IDENTITY">Identity Document</option>
                <option value="EMPLOYMENT">Employment Document</option>
                <option value="AGREEMENT">Agreement</option>
                <option value="FINANCIAL">Financial Document</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Document Number
              </label>

              <input
                type="text"
                value={item.document_number}
                onChange={(e) =>
                  updateDocument(index, "document_number", e.target.value)
                }
                placeholder="Document reference number"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#181830]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Issue Date
              </label>

              <input
                type="date"
                value={item.issue_date}
                onChange={(e) =>
                  updateDocument(index, "issue_date", e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#181830]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Expiry Date
              </label>

              <input
                type="date"
                value={item.expiry_date}
                onChange={(e) =>
                  updateDocument(index, "expiry_date", e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#181830]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Document File
            </label>

            <div className="rounded-lg border border-dashed border-gray-300 p-4">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) =>
                  handleFileChange(index, e.target.files?.[0])
                }
                className="block w-full text-sm text-gray-600"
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
                <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-50 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-700">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(item.file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => updateDocument(index, "file", null)}
                    className="ml-3 text-sm text-red-500"
                  >
                    Remove File
                  </button>
                </div>
              )}

              <p className="mt-2 text-xs text-gray-400">
                PDF, JPG or PNG · Maximum 5 MB
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              value={item.description}
              onChange={(e) =>
                updateDocument(index, "description", e.target.value)
              }
              rows={3}
              placeholder="Additional details about this document..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#181830]"
            />
          </div>
        </div>
      ))}

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}