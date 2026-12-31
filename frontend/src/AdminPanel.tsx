import { type ChangeEvent, type FormEvent, useState } from 'react';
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

const REQUIRED_DOCS_MAP: Record<string, string> = {
  admission:
    'Aadhaar Card, 10th & 12th Marksheet, Passport Photo, Signature, TC/Migration, Mobile & Email',
  exam: 'Registration/Roll No., Previous Marksheet, Aadhaar Card, Passport Photo, Signature',
  scholarship:
    'Income Certificate, Caste Certificate, Domicile Certificate, Bank Passbook, Fee Receipt, Last Year Marksheet, Aadhaar Card',
  'bank-account': 'Aadhaar Card, PAN Card (if available), Passport Photo, Mobile Number',
  'income-cert': 'Aadhaar Card, Ration Card / Family ID, Passport Photo, Self-Declaration Form',
  'caste-cert':
    'Aadhaar Card, Father/Family Caste Proof, Ration Card / Family ID, Passport Photo',
  'domicile-cert':
    'Aadhaar Card, Electricity Bill / Ration Card, School TC / Marksheet, Passport Photo',
};

function getStatusPortalUrl(serviceSlug: string): { label: string; url: string } | null {
  if (
    serviceSlug === 'income-cert' ||
    serviceSlug === 'caste-cert' ||
    serviceSlug === 'domicile-cert'
  ) {
    return { label: 'e-District UP', url: 'https://edistrict.up.gov.in' };
  }
  if (serviceSlug === 'scholarship') {
    return { label: 'UP Scholarship', url: 'https://scholarship.up.gov.in' };
  }
  return null;
}

function normalizeWhatsAppPhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [adminKey, setAdminKey] = useState('');
  const [memberName, setMemberName] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingBatchId, setUploadingBatchId] = useState<number | null>(null);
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
  const [edits, setEdits] = useState<
    Record<number, { status: string; registrationNumber: string }>
  >({});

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

  const handleWhatsAppAccept = async (app: AdminAppRow) => {
    const phone = normalizeWhatsAppPhone(app.studentMobile);
    if (!phone) {
      setError('Is student ka mobile number available nahi hai.');
      return;
    }

    const docs =
      REQUIRED_DOCS_MAP[app.serviceSlug] ??
      'Aadhaar Card, Passport Photo, aur Active Mobile Number';
    const sender = memberName.trim() || 'Team B-17';

    const message = [
      `Hi ${app.studentName},`,
      `Main B-17 Team se *${sender}* bol raha hoon.`,
      `Aapka *${app.formName}* request (Tracking ID: *${app.trackingCode}*) accept ho gaya hai.`,
      ``,
      `Kripya ye required documents is WhatsApp number par bhej dein:`,
      `${docs}`,
      ``,
      `— B-17 Platform (Your Trust, Our Dedication)`,
    ].join('\n');

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );

    if (app.status === 'SUBMITTED') {
      try {
        await api.adminUpdateStatus(adminKey.trim(), app.id, {
          status: 'IN_REVIEW',
          registrationNumber: edits[app.id]?.registrationNumber ?? app.registrationNumber ?? '',
        });
        setNotice(`Accepted by ${sender} — WhatsApp opened & status set to IN_REVIEW.`);
        await loadData(adminKey);
      } catch {
        // Keep WhatsApp flow uninterrupted
      }
    }
  };

  const handleWhatsAppStatus = (app: AdminAppRow) => {
    const phone = normalizeWhatsAppPhone(app.studentMobile);
    if (!phone) {
      setError('Is student ka mobile number available nahi hai.');
      return;
    }

    const draft = edits[app.id] ?? {
      status: app.status,
      registrationNumber: app.registrationNumber,
    };
    const sender = memberName.trim() || 'Team B-17';
    const portal = getStatusPortalUrl(app.serviceSlug);
    const isBank = app.serviceSlug === 'bank-account';

    const lines = [
      `Hi ${app.studentName},`,
      `B-17 Update by *${sender}* for *${app.formName}* (${app.trackingCode}):`,
      `• Status: *${draft.status}*`,
    ];

    if (draft.registrationNumber) {
      lines.push(`• Ref / Registration No.: *${draft.registrationNumber}*`);
    }
    if (isBank) {
      lines.push(
        ``,
        `Aapke registered mobile number par Bank Account No. ka SMS/message aa jayega.`
      );
    } else if (portal) {
      lines.push(``, `Status check link (${portal.label}): ${portal.url}`);
    }
    lines.push(``, `— B-17 Platform`);

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleBatchExcelUpload = async (
    batchId: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingBatchId(batchId);
    setError('');
    setNotice('');
    try {
      const res = await api.uploadBatchExcel(adminKey.trim(), batchId, file);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Excel upload failed.');
    } finally {
      setUploadingBatchId(null);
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
            B-17 Team Desk{unlocked && memberName.trim() ? ` · ${memberName.trim()}` : ''}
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
        <form onSubmit={handleUnlock} className="grid max-w-2xl gap-3 sm:grid-cols-3">
          <input
            required
            type="text"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            placeholder="Your Name (e.g. Mohd Bilal)"
            className="rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
          />
          <input
            required
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="Enter Admin Key"
            className="rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#1F3D2E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6B7F4E] disabled:opacity-60"
          >
            {loading ? 'Checking...' : 'Unlock Desk'}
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
              <table className="w-full min-w-[900px] text-left text-xs">
                <thead className="bg-[#F8F7F4] text-[#5A4A3A]">
                  <tr>
                    <th className="p-3">Tracking ID</th>
                    <th className="p-3">Student</th>
                    <th className="p-3">Form</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Ref / Reg. No.</th>
                    <th className="p-3">Actions</th>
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
                            placeholder="Ref / Reg No."
                            className="w-28 rounded-lg border border-[#A2B5A0] px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleWhatsAppAccept(app)}
                              className="rounded-lg bg-[#1F3D2E] px-2.5 py-1 font-semibold text-white hover:bg-[#6B7F4E]"
                            >
                              Accept &amp; WA
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveRow(app.id)}
                              className="rounded-lg bg-[#6B7F4E] px-2.5 py-1 font-semibold text-white hover:bg-[#1F3D2E]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => handleWhatsAppStatus(app)}
                              className="rounded-lg border border-[#4C6A73] px-2.5 py-1 font-semibold text-[#4C6A73] hover:bg-[#4C6A73] hover:text-white"
                            >
                              Send Ref
                            </button>
                          </div>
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
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold text-[#1F3D2E]">College Bulk Batches</h3>
              <p className="text-[11px] text-[#5A4A3A]">
                Excel columns: <strong>Department</strong> | Student Name | Father Name | Reference No | Status
              </p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-[#A2B5A0]/40">
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead className="bg-[#F8F7F4] text-[#5A4A3A]">
                  <tr>
                    <th className="p-3">Institution</th>
                    <th className="p-3">Service</th>
                    <th className="p-3">Session</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Students</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3">Upload Excel</th>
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
                      <td className="p-3">
                        <label className="inline-flex cursor-pointer items-center rounded-lg bg-[#4C6A73] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:opacity-90">
                          {uploadingBatchId === b.id ? 'Uploading...' : 'Upload .xlsx'}
                          <input
                            type="file"
                            accept=".xlsx"
                            className="hidden"
                            disabled={uploadingBatchId === b.id}
                            onChange={(e) => handleBatchExcelUpload(b.id, e)}
                          />
                        </label>
                      </td>
                    </tr>
                  ))}
                  {batches.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-4 text-center text-[#5A4A3A]">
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