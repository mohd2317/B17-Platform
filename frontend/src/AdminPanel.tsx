import { type FormEvent, useState } from 'react';
import { api } from './api';

type AdminAppRow = {
  id: number;
  trackingCode: string;
  formName: string;
  serviceSlug: string;
  status: string;
  registrationNumber: string;
  notes: string;
  studentName: string;
  studentEmail: string;
  studentMobile: string;
};

type AdminBatchRow = {
  id: number;
  institutionName: string;
  institutionType: string;
  udiseAisheCode: string;
  collegeEmail: string;
  collegeMobile: string;
  serviceType: string;
  sessionYear: string;
  courseName: string;
  studentCount: number;
  extraOption: string;
  notes: string;
};

interface AdminPanelProps {
  onClose: () => void;
}

const STATUS_OPTIONS = ['SUBMITTED', 'IN_REVIEW', 'ACTION_REQUIRED', 'COMPLETED'];

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [adminKey, setAdminKey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalApplications: 0,
    totalBatches: 0,
    totalBatchStudents: 0,
  });
  const [applications, setApplications] = useState<AdminAppRow[]>([]);
  const [batches, setBatches] = useState<AdminBatchRow[]>([]);
  const [edits, setEdits] = useState<Record<number, { status: string; registrationNumber: string }>>(
    {}
  );

  const loadData = async (key: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminOverview(key.trim());
      setStats({
        totalStudents: data.totalStudents,
        totalApplications: data.totalApplications,
        totalBatches: data.totalBatches,
        totalBatchStudents: data.totalBatchStudents,
      });
      setApplications(data.applications);
      setBatches(data.batches);
      const map: Record<number, { status: string; registrationNumber: string }> = {};
      for (const a of data.applications) {
        map[a.id] = {
          status: a.status || 'SUBMITTED',
          registrationNumber: a.registrationNumber || '',
        };
      }
      setEdits(map);
      setUnlocked(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid Admin Key.');
      setUnlocked(false);
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    loadData(adminKey);
  };

  const handleSaveRow = async (id: number) => {
    const draft = edits[id];
    if (!draft) return;
    setError('');
    setNotice('');
    try {
      await api.adminUpdateStatus(adminKey.trim(), id, draft);
      setNotice('Status updated & student notified via email!');
      await loadData(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleDownloadBackup = async () => {
    setError('');
    try {
      await api.downloadExcelBackup(adminKey.trim());
      setNotice('Excel backup downloaded!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  return (
    <section className="space-y-6 rounded-3xl border border-[#A2B5A0]/50 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7F4E]">
            B-17 Team Desk
          </p>
          <h2 className="text-2xl font-bold text-[#1F3D2E]">Admin Panel</h2>
        </div>
        <div className="flex gap-2">
          {unlocked && (
            <>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="rounded-xl bg-[#4C6A73] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Download Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={() => loadData(adminKey)}
                className="rounded-xl border border-[#1F3D2E] px-3 py-2 text-xs font-semibold text-[#1F3D2E] hover:bg-[#1F3D2E] hover:text-white"
              >
                Refresh
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#A2B5A0] px-3 py-2 text-xs font-semibold text-[#5A4A3A] hover:bg-[#DCC8A3]/30"
          >
            Back to Home
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-[#6B7F4E]/40 bg-[#6B7F4E]/10 px-3.5 py-2.5 text-sm text-[#1F3D2E]">
          {notice}
        </div>
      )}

      {!unlocked ? (
        <form onSubmit={handleUnlock} className="flex max-w-md flex-col gap-3 sm:flex-row">
          <input
            required
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="Enter Admin Key (EXPORT_SECRET)"
            className="flex-1 rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#1F3D2E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6B7F4E] disabled:opacity-60"
          >
            {loading ? 'Checking...' : 'Unlock'}
          </button>
        </form>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-[#F8F7F4] p-4">
              <p className="text-2xl font-extrabold text-[#1F3D2E]">{stats.totalStudents}</p>
              <p className="text-xs font-medium text-[#5A4A3A]">Students</p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F4] p-4">
              <p className="text-2xl font-extrabold text-[#1F3D2E]">{stats.totalApplications}</p>
              <p className="text-xs font-medium text-[#5A4A3A]">Applications</p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F4] p-4">
              <p className="text-2xl font-extrabold text-[#4C6A73]">{stats.totalBatches}</p>
              <p className="text-xs font-medium text-[#5A4A3A]">College Batches</p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F4] p-4">
              <p className="text-2xl font-extrabold text-[#4C6A73]">{stats.totalBatchStudents}</p>
              <p className="text-xs font-medium text-[#5A4A3A]">Bulk Students</p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-lg font-bold text-[#1F3D2E]">Student Applications</h3>
            <div className="overflow-x-auto rounded-2xl border border-[#A2B5A0]/40">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="bg-[#F8F7F4] text-[#5A4A3A]">
                  <tr>
                    <th className="p-3">Tracking ID</th>
                    <th className="p-3">Student</th>
                    <th className="p-3">Form</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Reg. No.</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => {
                    const draft = edits[app.id] ?? {
                      status: app.status,
                      registrationNumber: app.registrationNumber,
                    };
                    return (
                      <tr key={app.id} className="border-t border-[#A2B5A0]/25">
                        <td className="p-3 font-mono font-semibold text-[#1F3D2E]">
                          {app.trackingCode}
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-[#1F3D2E]">{app.studentName}</div>
                          <div className="text-[11px] text-[#5A4A3A]">
                            {app.studentMobile || app.studentEmail}
                          </div>
                        </td>
                        <td className="p-3">{app.formName}</td>
                        <td className="p-3">
                          <select
                            value={draft.status}
                            onChange={(e) =>
                              setEdits((prev) => ({
                                ...prev,
                                [app.id]: { ...draft, status: e.target.value },
                              }))
                            }
                            className="rounded-lg border border-[#A2B5A0] bg-white px-2 py-1 text-xs"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3">
                          <input
                            value={draft.registrationNumber}
                            onChange={(e) =>
                              setEdits((prev) => ({
                                ...prev,
                                [app.id]: { ...draft, registrationNumber: e.target.value },
                              }))
                            }
                            placeholder="Reg No."
                            className="w-28 rounded-lg border border-[#A2B5A0] px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => handleSaveRow(app.id)}
                            className="rounded-lg bg-[#6B7F4E] px-3 py-1 font-semibold text-white hover:bg-[#1F3D2E]"
                          >
                            Save
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {applications.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-[#5A4A3A]">
                        No student applications yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-lg font-bold text-[#1F3D2E]">College Bulk Batches</h3>
            <div className="overflow-x-auto rounded-2xl border border-[#A2B5A0]/40">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="bg-[#F8F7F4] text-[#5A4A3A]">
                  <tr>
                    <th className="p-3">Institution</th>
                    <th className="p-3">Service</th>
                    <th className="p-3">Session</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Students</th>
                    <th className="p-3">Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.map((b) => (
                    <tr key={b.id} className="border-t border-[#A2B5A0]/25">
                      <td className="p-3 font-semibold text-[#1F3D2E]">
                        {b.institutionName}
                        <span className="block text-[11px] font-normal text-[#5A4A3A]">
                          {b.institutionType} {b.udiseAisheCode ? `· ${b.udiseAisheCode}` : ''}
                        </span>
                      </td>
                      <td className="p-3">{b.serviceType}</td>
                      <td className="p-3">{b.sessionYear}</td>
                      <td className="p-3">{b.courseName}</td>
                      <td className="p-3 font-bold text-[#4C6A73]">{b.studentCount}</td>
                      <td className="p-3">{b.collegeMobile || b.collegeEmail}</td>
                    </tr>
                  ))}
                  {batches.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-[#5A4A3A]">
                        No college batches yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
