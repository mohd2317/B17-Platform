import { useEffect, useMemo, useState } from 'react';
import { api, type CollegeBatchRecord } from './api';

interface CollegeRecordsSectionProps {
  collegeId: number;
  institutionName: string;
}

export default function CollegeRecordsSection({
  collegeId,
  institutionName,
}: CollegeRecordsSectionProps) {
  const [records, setRecords] = useState<CollegeBatchRecord[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadRecords = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await api.getCollegeRecords(collegeId);
      setRecords(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load department records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [collegeId]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    for (const r of records) {
      if (r.department) set.add(r.department);
    }
    return Array.from(set).sort();
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (departmentFilter !== 'ALL' && r.department !== departmentFilter) return false;
      if (!q) return true;
      return (
        (r.studentName || '').toLowerCase().includes(q) ||
        (r.fatherName || '').toLowerCase().includes(q) ||
        (r.referenceNo || '').toLowerCase().includes(q) ||
        (r.department || '').toLowerCase().includes(q)
      );
    });
  }, [records, departmentFilter, search]);

  const handleDownload = async () => {
    setError('');
    try {
      await api.downloadCollegeRecordsExcel(collegeId, institutionName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  return (
    <div className="rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#1F3D2E]">
            Completed Student Records ({records.length})
          </h3>
          <p className="text-xs text-[#5A4A3A]">
            Department-wise Reference No. &amp; Status — uploaded by B-17 Team.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadRecords}
            className="rounded-xl border border-[#1F3D2E] px-3 py-1.5 text-xs font-semibold text-[#1F3D2E] hover:bg-[#1F3D2E] hover:text-white"
          >
            Refresh
          </button>
          {records.length > 0 && (
            <button
              type="button"
              onClick={handleDownload}
              className="rounded-xl bg-[#4C6A73] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
            >
              Download Excel (.xlsx)
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student, father name, or ref no..."
          className="flex-1 min-w-[200px] rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-xs outline-none focus:border-[#4C6A73]"
        />
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-xs outline-none focus:border-[#4C6A73]"
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-4 text-xs text-[#5A4A3A]">Loading records...</p>
      ) : filtered.length === 0 ? (
        <p className="mt-4 rounded-xl bg-[#F8F7F4] p-4 text-xs text-[#5A4A3A]">
          Abhi koi completed Excel record upload nahi hua hai. Forms complete hone ke baad B-17 team yahan department-wise sheet upload karegi.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#A2B5A0]/35">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-[#F8F7F4] text-[#5A4A3A]">
              <tr>
                <th className="p-3">Department</th>
                <th className="p-3">Student Name</th>
                <th className="p-3">Father Name</th>
                <th className="p-3">Reference No.</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rec) => (
                <tr key={rec.id} className="border-t border-[#A2B5A0]/20 text-[#1F3D2E]">
                  <td className="p-3 font-semibold">{rec.department}</td>
                  <td className="p-3">{rec.studentName}</td>
                  <td className="p-3 text-[#5A4A3A]">{rec.fatherName}</td>
                  <td className="p-3 font-mono font-semibold text-[#4C6A73]">
                    {rec.referenceNo}
                  </td>
                  <td className="p-3">
                    <span className="rounded-full bg-[#DCC8A3]/55 px-2 py-0.5 text-[11px] font-semibold">
                      {rec.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}