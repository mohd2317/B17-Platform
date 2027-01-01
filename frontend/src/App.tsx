import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import AdminPanel from './AdminPanel';
import {
  api,
  tokenStore,
  type College,
  type ServiceItem,
  type Student,
  type StudentApplication,
} from './api';
import TurnstileWidget from './TurnstileWidget';
import ForgotPasswordModal from './ForgotPasswordModal';
import CollegeRecordsSection from './CollegeRecordsSection';


type View = 'home' | 'auth' | 'student' | 'college' | 'admin';
type Role = 'student' | 'college';
type CommunityKey = 'boys' | 'girls';

type Partner = {
  slug: string;
  short: string;
  name: string;
  sub: string;
  mapUrl: string;
};

const TRUSTED_PARTNERS: Partner[] = [
  {
    slug: 'msu',
    short: 'MSU',
    name: 'Maa Shakambhari University',
    sub: 'Saharanpur',
    mapUrl: 'https://share.google/KQlHsgwAgTDP1JLZs',
  },
  {
    slug: 'ips',
    short: 'IPS',
    name: 'Institute of Professional Studies',
    sub: 'Gangoh',
    mapUrl: 'https://share.google/DtmTXGgBfIMXa970U',
  },
  {
    slug: 'rkm',
    short: 'RKM',
    name: 'Ram Krishn Mehta Inter College',
    sub: 'Gangoh',
    mapUrl: 'https://share.google/XOZoV9hZWalFpXeXU',
  },
  {
    slug: 'kiem',
    short: 'KIEM',
    name: 'Krishna Institute of Education & Management',
    sub: 'Partner Institute',
    mapUrl: 'https://share.google/94xu3SBl3hLGF7D2Q',
  },
  {
    slug: 'rmiet',
    short: 'RMIET',
    name: 'Rajiv Memorial Institute (RMIET)',
    sub: 'Partner Institute',
    mapUrl: 'https://share.google/w31MLJJq5ih3kSvtD',
  },
  {
    slug: 'wcmt',
    short: 'WCMT',
    name: 'Webtech College of Management & Technology',
    sub: 'Gangoh, Saharanpur',
    mapUrl: 'https://share.google/jXRSKxFJBMjMiL82J',
  },
  {
    slug: 'akic',
    short: 'AKIC',
    name: "Aarya Kanya Inter College (Verma's Nivas)",
    sub: 'Partner School',
    mapUrl: 'https://share.google/jlLUf0SgmdjETo3A7',
  },
];

// Apne WhatsApp Channel / Group ke real links yahan paste kar dena.
// QR code images: frontend/public/community/boys-qr.png aur girls-qr.png
const WHATSAPP_COMMUNITIES: Record<
  CommunityKey,
  { title: string; subtitle: string; url: string; qrPath: string; desc: string }
> = {
  boys: {
    title: 'Boys · Freshers Jobs & Opportunities',
    subtitle: 'WhatsApp Channel',
    url: 'https://whatsapp.com/channel/0029VbEV94jB4hdSJ04LpG1O', 
    qrPath: '/community/boys-qr.png',
    desc: 'Freshers job vacancies, internships, walk-in drives, aur career updates sirf Boys community ke liye.',
  },
  girls: {
    title: 'Girls · Freshers Jobs & Opportunities',
    subtitle: 'WhatsApp Channel',
    url: 'https://whatsapp.com/channel/0029VbES8DM7oQhVzjh1ju0A', 
    qrPath: '/community/girls-qr.png',
    desc: 'Freshers job vacancies, internships, scholarships, aur career updates sirf Girls community ke liye.',
  },
};

const OFFICIAL_PORTALS: Record<string, { label: string; url: string; helper: string }> = {
  admission: {
    label: 'MSU Official Portal',
    url: 'https://msuniversity.ac.in',
    helper: 'Khud apply karne ke liye university ke official admission portal par jayein.',
  },
  exam: {
    label: 'MSU Exam Portal',
    url: 'https://msuniversity.ac.in',
    helper: 'Khud apply karne ke liye official university exam portal par jayein.',
  },
  scholarship: {
    label: 'UP Scholarship Portal',
    url: 'https://scholarship.up.gov.in',
    helper: 'Fresh / Renewal UP Scholarship form ya status check karne ke liye official portal kholein.',
  },
  'income-cert': {
    label: 'e-District UP Portal',
    url: 'https://edistrict.up.gov.in',
    helper: 'Income Certificate khud apply karne ya status check karne ke liye e-District UP kholein.',
  },
  'caste-cert': {
    label: 'e-District UP Portal',
    url: 'https://edistrict.up.gov.in',
    helper: 'Caste Certificate khud apply karne ya status check karne ke liye e-District UP kholein.',
  },
  'domicile-cert': {
    label: 'e-District UP Portal',
    url: 'https://edistrict.up.gov.in',
    helper: 'Domicile Certificate khud apply karne ya status check karne ke liye e-District UP kholein.',
  },
  'bank-account': {
    label: 'Jan Dhan / Bank Info',
    url: 'https://pmjdy.gov.in',
    helper: 'Bank account open hone ke baad aapke registered mobile number par Bank Account No. ka SMS/message aa jayega.',
  },
};

const FALLBACK_SERVICES: ServiceItem[] = [
  {
    id: 1,
    slug: 'admission',
    name: 'Admission Form',
    category: 'Academic',
    requiredDocuments:
      'Aadhaar Card, 10th & 12th Marksheet, Passport Size Photo, Signature, Transfer / Migration Certificate, Mobile & Email',
  },
  {
    id: 2,
    slug: 'exam',
    name: 'Exam Form',
    category: 'Academic',
    requiredDocuments:
      'Registration / Roll Number, Previous Semester Marksheet, Aadhaar Card, Passport Size Photo, Signature',
  },
  {
    id: 3,
    slug: 'scholarship',
    name: 'Scholarship Form',
    category: 'Financial Aid',
    requiredDocuments:
      'Income Certificate, Caste Certificate, Domicile Certificate, Bank Passbook, Fee Receipt, Last Year Marksheet, Aadhaar Card',
  },
  {
    id: 4,
    slug: 'bank-account',
    name: 'Bank Account Support',
    category: 'Supporting Docs',
    requiredDocuments: 'Aadhaar Card, PAN Card (if available), Passport Size Photo, Mobile Number',
  },
  {
    id: 5,
    slug: 'income-cert',
    name: 'Income Certificate',
    category: 'Supporting Docs',
    requiredDocuments:
      'Aadhaar Card, Ration Card / Family ID, Passport Size Photo, Self-Declaration Form',
  },
  {
    id: 6,
    slug: 'caste-cert',
    name: 'Caste Certificate',
    category: 'Supporting Docs',
    requiredDocuments:
      'Aadhaar Card, Father/Family Caste Proof, Ration Card / Family ID, Passport Size Photo',
  },
  {
    id: 7,
    slug: 'domicile-cert',
    name: 'Domicile Certificate',
    category: 'Supporting Docs',
    requiredDocuments:
      'Aadhaar Card, Electricity Bill / Ration Card, School TC or Marksheet, Passport Size Photo',
  },
];

function parseDocs(raw?: string): string[] {
  if (!raw) return ['Aadhaar Card', 'Passport Size Photo', 'Active Mobile Number'];
  return raw
    .split(/[,;\n|]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function PartnerCard({ partner }: { partner: Partner }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <a
      href={partner.mapUrl}
      target="_blank"
      rel="noreferrer"
      className="flex w-72 shrink-0 items-center gap-3 rounded-2xl border border-[#A2B5A0]/40 bg-[#F8F7F4] p-4 transition hover:border-[#1F3D2E] hover:shadow-sm"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#DCC8A3] text-xs font-extrabold text-[#1F3D2E]">
        {!imgFailed ? (
          <img
            src={`/partners/${partner.slug}.png`}
            alt={partner.name}
            onError={() => setImgFailed(true)}
            className="h-full w-full bg-white object-contain p-1"
          />
        ) : (
          <span>{partner.short}</span>
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-[#1F3D2E]">{partner.name}</p>
        <p className="truncate text-xs text-[#5A4A3A]">{partner.sub}</p>
      </div>
    </a>
  );
}

function CommunityQrImage({ src, alt }: { src: string; alt: string }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div className="flex h-44 w-44 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#A2B5A0] bg-[#F8F7F4] px-3 text-center">
        <span className="text-xs font-bold text-[#1F3D2E]">QR Coming Soon</span>
        <span className="mt-1 text-[11px] text-[#5A4A3A]">
          Add image in public/community/
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setImgFailed(true)}
      className="h-44 w-44 rounded-2xl border border-[#A2B5A0]/50 bg-white object-contain p-2 shadow-sm"
    />
  );
}

export default function App() {
  const navRef = useRef<HTMLElement | null>(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [view, setView] = useState<View>('home');
  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [helpingOpen, setHelpingOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [communityModal, setCommunityModal] = useState<CommunityKey | null>(null);

  const [trackInput, setTrackInput] = useState('');
  const [trackResult, setTrackResult] = useState<StudentApplication | null>(null);
  const [trackError, setTrackError] = useState('');

  const [role, setRole] = useState<Role>('student');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState<Student | null>(null);
  const [college, setCollege] = useState<College | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [mobile, setMobile] = useState('');
  const [course, setCourse] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [instType, setInstType] = useState('COLLEGE');
  const [udiseCode, setUdiseCode] = useState('');

  const [apps, setApps] = useState<StudentApplication[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(['admission']);
  const [appFormName, setAppFormName] = useState('');
  const [appRollNo, setAppRollNo] = useState('');
  const [appNotes, setAppNotes] = useState('');
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const [serviceType, setServiceType] = useState('Scholarship Form');
  const [sessionYear, setSessionYear] = useState('2026-27');
  const [batchCourse, setBatchCourse] = useState('');
  const [studentCount, setStudentCount] = useState('30');
  const [extraOption, setExtraOption] = useState('Fresh');
  const [batchSemester, setBatchSemester] = useState('1st Year');
  const [batchNotes, setBatchNotes] = useState('');

  // Load services + server health
  useEffect(() => {
    api
      .getServices()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setServices(list);
        }
        setBackendOnline(true);
      })
      .catch(() => {
        setBackendOnline(false);
      });
  }, []);

  // Auto-close navbar dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setServicesOpen(false);
        setHelpingOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setServicesOpen(false);
        setHelpingOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isInDashboard = view === 'student' || view === 'college';

  const formDocs = useMemo(() => {
    const activeSlugs = selectedSlugs.length > 0 ? selectedSlugs : ['admission'];
    const docSet = new Set<string>();
    for (const slug of activeSlugs) {
      const svc = services.find((s) => s.slug === slug);
      for (const d of parseDocs(svc?.requiredDocuments)) {
        docSet.add(d);
      }
    }
    return Array.from(docSet);
  }, [selectedSlugs, services]);

  const toggleServiceSlug = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        if (prev.length === 1) return prev; // Keep at least 1 selected
        return prev.filter((item) => item !== slug);
      }
      return [...prev, slug];
    });
  };

  const totalBatchStudents = (college?.batches ?? []).reduce(
    (sum, batch) => sum + (Number(batch.studentCount) || 0),
    0
  );

  const loadStudentApps = async (id: number) => {
    const list = await api.getStudentApps(id);
    setApps(Array.isArray(list) ? list : []);
  };

  const refreshCollege = async (id: number) => {
    const updated = await api.getCollege(id);
    setCollege(updated);
  };

  const handleTrackSearch = async (e: FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTrackResult(null);
    if (!trackInput.trim()) return;
    try {
      const result = await api.trackApplication(trackInput);
      setTrackResult(result);
    } catch (err) {
      setTrackError(
        err instanceof Error ? err.message : 'Application not found for this tracking code.'
      );
    }
  };

  const resetOtpState = () => {
    setOtpSent(false);
    setOtpCode('');
    setEmailVerified(false);
  };

  const handleSendOtp = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Please enter your email address first.');
      return;
    }
    if (!turnstileToken) {
      setError('Please complete the "Verify you are human" check first.');
      return;
    }
    setOtpLoading(true);
    try {
      await api.sendOtp(email.trim(), turnstileToken);
      setOtpSent(true);
      setEmailVerified(false);
      setNotice('OTP sent! Please check your email inbox (and Spam folder).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send OTP.');
    } finally {
      setOtpLoading(false);
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    setNotice('');
    if (!otpCode.trim()) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }
    setOtpLoading(true);
    try {
      await api.verifyOtp(email.trim(), otpCode.trim());
      setEmailVerified(true);
      setNotice('Email verified! Now complete captcha and click Create Account.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (authMode === 'register' && !emailVerified) {
      setError('Please verify your email with OTP before registering.');
      return;
    }

    if (!turnstileToken) {
      setError('Please complete the "Verify you are human" check.');
      return;
    }

    setLoading(true);
    try {
      if (role === 'student') {
        const s =
          authMode === 'login'
            ? await api.loginStudent(email.trim(), password, turnstileToken)
            : await api.registerStudent(
                {
                  fullName: fullName.trim(),
                  fatherName: fatherName.trim(),
                  mobile: mobile.trim(),
                  course: course.trim(),
                  email: email.trim(),
                  password,
                },
                turnstileToken
              );
        setStudent(s);
        setCollege(null);
        await loadStudentApps(s.id);
        setView('student');
        setNotice(`Welcome, ${s.fullName}!`);
      } else {
        const c =
          authMode === 'login'
            ? await api.loginCollege(email.trim(), password, turnstileToken)
            : await api.registerCollege(
                {
                  institutionName: institutionName.trim(),
                  institutionType: instType,
                  udiseCode: udiseCode.trim(),
                  mobile: mobile.trim(),
                  email: email.trim(),
                  password,
                },
                turnstileToken
              );
        const fullCollege = await api.getCollege(c.id).catch(() => c);
        setCollege(fullCollege);
        setStudent(null);
        setView('college');
        setNotice(`Welcome, ${fullCollege.institutionName}!`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Check backend.');
    } finally {
      setLoading(false);
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
    }
  };

  const handleStudentAppSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!student) return;
    if (selectedSlugs.length === 0) {
      setError('Please select at least one service.');
      return;
    }

    setError('');
    setNotice('');
    setLoading(true);

    const readyDocs = formDocs.filter((doc) => checkedDocs[doc]);
    const combinedNotes = [
      appRollNo.trim() ? `Roll/Reg No: ${appRollNo.trim()}` : '',
      readyDocs.length > 0 ? `Docs Ready: ${readyDocs.join(', ')}` : 'Docs Ready: None ticked yet',
      appNotes.trim(),
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const trackingCodes: string[] = [];
      for (const slug of selectedSlugs) {
        const svc = services.find((s) => s.slug === slug);
        const displayLabel = appFormName.trim()
          ? selectedSlugs.length > 1
            ? `${svc?.name ?? slug} (${appFormName.trim()})`
            : appFormName.trim()
          : svc?.name ?? slug;

        const created = await api.submitStudentApp({
          studentId: student.id,
          serviceSlug: slug,
          formName: displayLabel,
          notes: combinedNotes,
        });
        trackingCodes.push(created.trackingCode);
      }

      await loadStudentApps(student.id);
      setAppFormName('');
      setAppRollNo('');
      setAppNotes('');
      setCheckedDocs({});
      const includesBank = selectedSlugs.includes('bank-account');
      setNotice(
        `${trackingCodes.length} request submitted! Tracking Code(s): ${trackingCodes.join(', ')}${
          includesBank
            ? ' — Bank Account open hone par aapke registered number par SMS/message aa jayega.'
            : ''
        }`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit application.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBatch = async (e: FormEvent) => {
    e.preventDefault();
    if (!college) return;
    setError('');
    setNotice('');
    setLoading(true);

    const combinedNotes = [
      batchSemester.trim() ? `Semester/Class: ${batchSemester.trim()}` : '',
      batchNotes.trim(),
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      await api.addCollegeBatch(college.id, {
        serviceType,
        sessionYear: sessionYear.trim(),
        courseName: batchCourse.trim(),
        studentCount: Number(studentCount) || 1,
        extraOption,
        notes: combinedNotes,
      });
      await refreshCollege(college.id);
      setBatchCourse('');
      setStudentCount('30');
      setBatchNotes('');
      setNotice('Batch added! B-17 team offline docs lekar Excel report update karegi (students ko koi message nahi jayega).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add batch.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    tokenStore.clear();
    setStudent(null);
    setCollege(null);
    setApps([]);
    setNotice('');
    setError('');
    setTurnstileToken('');
    setTurnstileResetKey((k) => k + 1);
    setServicesOpen(false);
    setHelpingOpen(false);
    setView('home');
    resetOtpState();
  };

  const openAuthFor = (nextRole: Role, mode: 'login' | 'register' = 'register') => {
    setRole(nextRole);
    setAuthMode(mode);
    setError('');
    setNotice('');
    setTurnstileToken('');
    setTurnstileResetKey((k) => k + 1);
    setServicesOpen(false);
    setHelpingOpen(false);
    setView('auth');
    resetOtpState();
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] font-sans text-[#1F3D2E]">
      <style>{`
        @keyframes b17-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .b17-marquee-track {
          display: flex;
          width: max-content;
          gap: 1rem;
          animation: b17-marquee 30s linear infinite;
        }
        .b17-marquee-wrapper:hover .b17-marquee-track {
          animation-play-state: paused;
        }
      `}</style>

      <header className="sticky top-0 z-40 border-b border-[#A2B5A0]/40 bg-[#F8F7F4] shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setServicesOpen(false);
              setHelpingOpen(false);
              setView(student ? 'student' : college ? 'college' : 'home');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F3D2E] text-sm font-bold tracking-tight text-[#DCC8A3] shadow-sm">
              B-17
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold text-[#1F3D2E]">B-17</span>
              <span className="block text-[11px] font-medium text-[#5A4A3A]">
                Student &amp; Campus Services
              </span>
            </span>
          </button>

          <nav ref={navRef} className="flex items-center gap-2 sm:gap-4">
            {!isInDashboard && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setServicesOpen(false);
                    setHelpingOpen(false);
                    setView('home');
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                    view === 'home'
                      ? 'bg-[#DCC8A3]/45 text-[#1F3D2E]'
                      : 'text-[#5A4A3A] hover:text-[#1F3D2E]'
                  }`}
                >
                  Home
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setServicesOpen((prev) => !prev);
                      setHelpingOpen(false);
                    }}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#5A4A3A] transition hover:text-[#1F3D2E]"
                  >
                    Services
                    <span className="text-xs">{servicesOpen ? '▲' : '▼'}</span>
                  </button>

                  {servicesOpen && (
                    <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-[#A2B5A0]/60 bg-white p-2 shadow-xl">
                      <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#5A4A3A]">
                        Click to view required documents
                      </p>
                      {services.map((svc) => (
                        <button
                          key={svc.slug}
                          type="button"
                          onClick={() => {
                            setSelectedService(svc);
                            setServicesOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[#1F3D2E] transition hover:bg-[#DCC8A3]/35"
                        >
                          <span>{svc.name}</span>
                          <span className="text-[11px] font-medium text-[#4C6A73]">Docs →</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setHelpingOpen((prev) => !prev);
                  setServicesOpen(false);
                }}
                className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-[#5A4A3A] transition hover:text-[#1F3D2E]"
              >
                Helping Hand
                <span className="text-xs">{helpingOpen ? '▲' : '▼'}</span>
              </button>

              {helpingOpen && (
                <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-[#A2B5A0]/60 bg-white p-2 shadow-xl">
                  <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#5A4A3A]">
                    Freshers Jobs &amp; Opportunities
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCommunityModal('boys');
                      setHelpingOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[#1F3D2E] hover:bg-[#DCC8A3]/35"
                  >
                    <span>Boys Community</span>
                    <span className="text-[11px] font-medium text-[#4C6A73]">Join →</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCommunityModal('girls');
                      setHelpingOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[#1F3D2E] hover:bg-[#DCC8A3]/35"
                  >
                    <span>Girls Community</span>
                    <span className="text-[11px] font-medium text-[#4C6A73]">Join →</span>
                  </button>
                </div>
              )}
            </div>

            {student ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setServicesOpen(false);
                    setHelpingOpen(false);
                    setView('student');
                  }}
                  className="rounded-lg bg-[#1F3D2E] px-3 py-1.5 text-sm font-medium text-[#F8F7F4] hover:bg-[#6B7F4E]"
                >
                  {student.fullName.split(' ')[0]} Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-[#A2B5A0] px-2.5 py-1.5 text-xs font-medium text-[#5A4A3A] hover:bg-[#DCC8A3]/30"
                >
                  Logout
                </button>
              </div>
            ) : college ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setServicesOpen(false);
                    setHelpingOpen(false);
                    setView('college');
                  }}
                  className="rounded-lg bg-[#4C6A73] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
                >
                  College Portal
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-[#A2B5A0] px-2.5 py-1.5 text-xs font-medium text-[#5A4A3A] hover:bg-[#DCC8A3]/30"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthFor('student', 'register')}
                className="rounded-lg bg-[#1F3D2E] px-4 py-2 text-sm font-semibold text-[#F8F7F4] shadow-sm transition hover:bg-[#6B7F4E]"
              >
                Login / Register
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {backendOnline === false && (
          <div className="mb-5 rounded-xl border border-[#DCC8A3] bg-[#DCC8A3]/30 px-4 py-2.5 text-sm text-[#5A4A3A]">
            Waking up B-17 server — free cloud server may take ~50 seconds on first load. Please refresh in a moment if login doesn&apos;t respond.
          </div>
        )}

        {view === 'admin' && <AdminPanel onClose={() => setView('home')} />}

        {view === 'home' && (
          <div className="space-y-12">
            <section className="relative overflow-hidden rounded-3xl border border-[#A2B5A0]/40 bg-white px-6 py-14 shadow-sm sm:px-12 sm:py-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex select-none items-center justify-center text-[180px] font-black leading-none tracking-tighter text-[#A2B5A0]/20 sm:text-[260px]"
              >
                17
              </div>

              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#DCC8A3]/45 px-3 py-1 text-xs font-semibold text-[#1F3D2E]">
                  <span className="h-2 w-2 rounded-full bg-[#6B7F4E]" />
                  Boys 17 · Assisted Campus Desk
                </span>

                <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#1F3D2E] sm:text-5xl">
                  Your academic forms, filed accurately and stress-free.
                </h1>

                <p className="mt-4 border-l-4 border-[#6B7F4E] pl-4 text-base italic text-[#5A4A3A] sm:text-lg">
                  &ldquo;Every big career begins with one correctly filled form.&rdquo;
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openAuthFor('student', 'register')}
                    className="rounded-xl bg-[#1F3D2E] px-6 py-3 text-sm font-semibold text-[#F8F7F4] shadow-sm transition hover:bg-[#6B7F4E]"
                  >
                    Student Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthFor('college', 'register')}
                    className="rounded-xl bg-[#4C6A73] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
                  >
                    School / College Bulk Portal
                  </button>
                </div>

                <form
                  onSubmit={handleTrackSearch}
                  className="mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    value={trackInput}
                    onChange={(e) => setTrackInput(e.target.value)}
                    placeholder="Track ID (e.g. B17-A1B2C3D4)"
                    className="flex-1 rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#1F3D2E] outline-none focus:border-[#1F3D2E]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl border border-[#1F3D2E] px-4 py-2.5 text-sm font-semibold text-[#1F3D2E] transition hover:bg-[#1F3D2E] hover:text-white"
                  >
                    Track Status
                  </button>
                </form>

                {trackError && (
                  <p className="mt-2 text-xs font-medium text-red-700">{trackError}</p>
                )}
                {trackResult && (
                  <div className="mt-3 max-w-md rounded-xl border border-[#6B7F4E]/40 bg-[#F8F7F4] p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1F3D2E]">{trackResult.formName}</span>
                      <span className="rounded-full bg-[#6B7F4E]/15 px-2.5 py-0.5 text-xs font-semibold text-[#1F3D2E]">
                        {trackResult.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#4C6A73]">
                      Tracking Code: {trackResult.trackingCode}
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section>
              <div className="mb-4">
                <h2 className="text-xl font-bold text-[#1F3D2E]">Our Services</h2>
                <p className="text-sm text-[#5A4A3A]">
                  Kisi bhi service par click karein — Required Documents dekhein, khud apply karein ya B-17 team se karwayein.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {services.map((svc) => (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() => setSelectedService(svc)}
                    className="group rounded-2xl border border-[#A2B5A0]/45 bg-white p-4 text-left shadow-sm transition hover:border-[#1F3D2E] hover:shadow"
                  >
                    <span className="inline-block rounded-md bg-[#DCC8A3]/45 px-2 py-0.5 text-[11px] font-semibold text-[#5A4A3A]">
                      {svc.category || 'Form Support'}
                    </span>
                    <h3 className="mt-2.5 text-base font-bold text-[#1F3D2E] group-hover:text-[#6B7F4E]">
                      {svc.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#4C6A73]">
                      View Required Documents →
                    </p>
                  </button>
                ))}
              </div>
            </section>

            <section className="overflow-hidden rounded-3xl border border-[#A2B5A0]/40 bg-white p-6 shadow-sm sm:p-8">
              <div className="text-center">
                <h2 className="text-lg font-bold text-[#1F3D2E]">Our Trusted Partners</h2>
                <p className="mt-1 text-xs text-[#5A4A3A]">
                  Hover to pause · Click any partner to view location
                </p>
              </div>
              <div className="b17-marquee-wrapper mt-5 overflow-hidden">
                <div className="b17-marquee-track">
                  {[...TRUSTED_PARTNERS, ...TRUSTED_PARTNERS].map((partner, idx) => (
                    <PartnerCard key={`${partner.slug}-${idx}`} partner={partner} />
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-3xl bg-[#1F3D2E] p-6 text-[#F8F7F4] sm:p-10">
              <h2 className="text-2xl font-bold text-[#DCC8A3]">About Us</h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#F8F7F4]/90 sm:text-base">
                B-17 is led by a team of BCA graduates (Boys 17) dedicated to helping students,
                schools, and colleges handle admissions, exam forms, scholarships, and essential
                certificates without errors or wasted queues.
              </p>
              <p className="mt-4 text-lg font-semibold text-[#DCC8A3]">
                &ldquo;Your Trust, Our Dedication&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setView('admin')}
                className="mt-5 rounded-lg border border-[#DCC8A3]/50 px-3 py-1.5 text-xs font-semibold text-[#DCC8A3] hover:bg-[#DCC8A3]/15"
              >
                Team Admin Desk
              </button>
            </section>
          </div>
        )}

        {view === 'auth' && (
          <section className="mx-auto max-w-lg rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-[#1F3D2E]">
              {authMode === 'login' ? 'Sign In to B-17' : 'Create B-17 Account'}
            </h2>
            <p className="mt-1 text-sm text-[#5A4A3A]">Choose your account type to continue.</p>

            <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#F8F7F4] p-1">
              <button
                type="button"
                onClick={() => {
                  setRole('student');
                  setError('');
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  role === 'student'
                    ? 'bg-[#1F3D2E] text-white shadow-sm'
                    : 'text-[#5A4A3A] hover:text-[#1F3D2E]'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('college');
                  setError('');
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  role === 'college'
                    ? 'bg-[#4C6A73] text-white shadow-sm'
                    : 'text-[#5A4A3A] hover:text-[#1F3D2E]'
                }`}
              >
                School / College
              </button>
            </div>

            <div className="mt-4 flex justify-center gap-4 text-sm">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setError('');
                }}
                className={`font-semibold ${
                  authMode === 'register'
                    ? 'border-b-2 border-[#1F3D2E] text-[#1F3D2E]'
                    : 'text-[#5A4A3A]'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setError('');
                }}
                className={`font-semibold ${
                  authMode === 'login'
                    ? 'border-b-2 border-[#1F3D2E] text-[#1F3D2E]'
                    : 'text-[#5A4A3A]'
                }`}
              >
                Login
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}
            {notice && (
              <div className="mt-4 rounded-xl border border-[#6B7F4E]/40 bg-[#6B7F4E]/10 px-3.5 py-2.5 text-sm text-[#1F3D2E]">
                {notice}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
              {authMode === 'register' && role === 'student' && (
                <>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
                  />
                  <input
                    required
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="Father's Name"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="Mobile Number"
                      className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
                    />
                    <input
                      required
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="Class / Course (e.g. BCA)"
                      className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
                    />
                  </div>
                </>
              )}

              {authMode === 'register' && role === 'college' && (
                <>
                  <input
                    required
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="Institution Name"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#4C6A73]"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={instType}
                      onChange={(e) => setInstType(e.target.value)}
                      className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#4C6A73]"
                    >
                      <option value="COLLEGE">College</option>
                      <option value="SCHOOL">School</option>
                      <option value="UNIVERSITY">University</option>
                    </select>
                    <input
                      value={udiseCode}
                      onChange={(e) => setUdiseCode(e.target.value)}
                      placeholder="UDISE / College Code"
                      className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#4C6A73]"
                    />
                  </div>
                  <input
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Contact Mobile Number"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#4C6A73]"
                  />
                </>
              )}

              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    required
                    type="email"
                    value={email}
                    disabled={authMode === 'register' && emailVerified}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (otpSent || emailVerified) resetOtpState();
                    }}
                    placeholder="Email Address"
                    className="flex-1 rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E] disabled:opacity-70"
                  />
                  {authMode === 'register' && !emailVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpLoading}
                      className="whitespace-nowrap rounded-xl border border-[#1F3D2E] px-3.5 py-2.5 text-xs font-semibold text-[#1F3D2E] transition hover:bg-[#1F3D2E] hover:text-white disabled:opacity-60"
                    >
                      {otpLoading ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  )}
                </div>

                {authMode === 'register' && !emailVerified && !otpSent && (
                  <p className="text-[11px] text-[#5A4A3A]">
                    Neeche &ldquo;Verify you are human&rdquo; tick karke Send OTP par click karein.
                  </p>
                )}

                {authMode === 'register' && emailVerified && (
                  <p className="text-xs font-semibold text-[#1F3D2E]">✓ Email verified</p>
                )}

                {authMode === 'register' && otpSent && !emailVerified && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="flex-1 rounded-xl border border-[#A2B5A0] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3D2E]"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={otpLoading}
                      className="whitespace-nowrap rounded-xl bg-[#6B7F4E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1F3D2E] disabled:opacity-60"
                    >
                      {otpLoading ? 'Checking...' : 'Verify OTP'}
                    </button>
                  </div>
                )}
              </div>

              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F3D2E]"
              />

              <TurnstileWidget onVerify={setTurnstileToken} resetKey={turnstileResetKey} />

              <button
                type="submit"
                disabled={loading}
                className={`w-full rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-60 ${
                  role === 'student'
                    ? 'bg-[#1F3D2E] hover:bg-[#6B7F4E]'
                    : 'bg-[#4C6A73] hover:opacity-90'
                }`}
              >
                {loading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Login'
                    : 'Create Account'}
              </button>

              {authMode === 'login' && (
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="mt-2 block w-full text-center text-xs font-semibold text-[#4C6A73] hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </form>
          </section>
        )}

        {view === 'student' && student && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7F4E]">
                  Student Dashboard
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#1F3D2E]">{student.fullName}</h2>
                <p className="text-sm text-[#5A4A3A]">
                  {student.course || 'Student'} · {student.email}
                  {student.mobile ? ` · ${student.mobile}` : ''}
                </p>
              </div>
              <div className="rounded-2xl bg-[#DCC8A3]/40 px-4 py-2 text-center">
                <p className="text-2xl font-extrabold text-[#1F3D2E]">{apps.length}</p>
                <p className="text-xs font-medium text-[#5A4A3A]">Applications</p>
              </div>
            </div>

            {notice && (
              <div className="rounded-xl border border-[#6B7F4E]/40 bg-[#6B7F4E]/10 px-4 py-2.5 text-sm font-medium text-[#1F3D2E]">
                {notice}
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-5">
              <form
                onSubmit={handleStudentAppSubmit}
                className="space-y-4 rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm lg:col-span-2"
              >
                <h3 className="text-lg font-bold text-[#1F3D2E]">Apply for New Form</h3>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#5A4A3A]">
                    Select Service(s) — ek se zyada select kar sakte hain
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {services.map((svc) => {
                      const active = selectedSlugs.includes(svc.slug);
                      return (
                        <button
                          key={svc.slug}
                          type="button"
                          onClick={() => toggleServiceSlug(svc.slug)}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-[#1F3D2E] bg-[#1F3D2E] text-white'
                              : 'border-[#A2B5A0] bg-[#F8F7F4] text-[#1F3D2E] hover:border-[#1F3D2E]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {svc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5A4A3A]">
                    Course / Extra Form Label (Optional)
                  </label>
                  <input
                    value={appFormName}
                    onChange={(e) => setAppFormName(e.target.value)}
                    placeholder="e.g. BCA 2nd Year"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#1F3D2E]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#5A4A3A]">
                    Roll No / Registration No (Optional)
                  </label>
                  <input
                    value={appRollNo}
                    onChange={(e) => setAppRollNo(e.target.value)}
                    placeholder="Enter Roll or Reg No"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#1F3D2E]"
                  />
                </div>

                <div className="rounded-xl bg-[#F8F7F4] p-3">
                  <p className="mb-2 text-xs font-semibold text-[#1F3D2E]">
                    Required Docs Do You Have?
                  </p>
                  <div className="space-y-1.5">
                    {formDocs.map((doc) => (
                      <label
                        key={doc}
                        className="flex cursor-pointer items-center gap-2 text-xs text-[#5A4A3A]"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(checkedDocs[doc])}
                          onChange={(e) =>
                            setCheckedDocs((prev) => ({ ...prev, [doc]: e.target.checked }))
                          }
                          className="h-3.5 w-3.5 accent-[#1F3D2E]"
                        />
                        <span>{doc}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={appNotes}
                  onChange={(e) => setAppNotes(e.target.value)}
                  placeholder="Any extra note for B-17 team..."
                  className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#1F3D2E]"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#1F3D2E] py-2.5 text-sm font-semibold text-white transition hover:bg-[#6B7F4E] disabled:opacity-60"
                >
                  {loading
                    ? 'Submitting...'
                    : `Submit ${selectedSlugs.length} Form Request${selectedSlugs.length > 1 ? 's' : ''}`}
                </button>
              </form>

              <div className="rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm lg:col-span-3">
                <h3 className="text-lg font-bold text-[#1F3D2E]">My Applications</h3>
                {apps.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-[#F8F7F4] p-4 text-sm text-[#5A4A3A]">
                    Abhi koi application submit nahi hui hai. Left side se pehla form submit karein.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {apps.map((app) => {
                      const portal = OFFICIAL_PORTALS[app.serviceSlug];
                      const isBank = app.serviceSlug === 'bank-account';
                      return (
                        <div
                          key={app.id}
                          className="rounded-2xl border border-[#A2B5A0]/40 bg-[#F8F7F4] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-bold text-[#1F3D2E]">{app.formName}</h4>
                            <span className="rounded-full bg-[#DCC8A3]/60 px-2.5 py-0.5 text-xs font-semibold text-[#1F3D2E]">
                              {app.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold text-[#4C6A73]">
                            Tracking Code: {app.trackingCode}
                          </p>
                          {app.notes && (
                            <p className="mt-1.5 text-xs text-[#5A4A3A]">{app.notes}</p>
                          )}
                          {isBank ? (
                            <p className="mt-2 rounded-lg bg-[#DCC8A3]/35 px-2.5 py-1.5 text-[11px] font-medium text-[#1F3D2E]">
                              Aapke registered mobile number par Bank Account No. ka SMS/message aa jayega.
                            </p>
                          ) : (
                            portal && (
                              <a
                                href={portal.url}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#4C6A73] hover:underline"
                              >
                                Check status on {portal.label} ↗
                              </a>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'college' && college && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#4C6A73]">
                  School / College Bulk Portal
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#1F3D2E]">
                  {college.institutionName}
                </h2>
                <p className="text-sm text-[#5A4A3A]">
                  {college.institutionType}
                  {college.udiseCode ? ` · Code: ${college.udiseCode}` : ''} · {college.email}
                </p>
              </div>
              <div className="flex gap-3">
                <div className="rounded-2xl bg-[#DCC8A3]/40 px-4 py-2 text-center">
                  <p className="text-2xl font-extrabold text-[#1F3D2E]">
                    {college.batches?.length ?? 0}
                  </p>
                  <p className="text-xs font-medium text-[#5A4A3A]">Batches</p>
                </div>
                <div className="rounded-2xl bg-[#4C6A73]/15 px-4 py-2 text-center">
                  <p className="text-2xl font-extrabold text-[#4C6A73]">{totalBatchStudents}</p>
                  <p className="text-xs font-medium text-[#5A4A3A]">Total Students</p>
                </div>
              </div>
            </div>

            {notice && (
              <div className="rounded-xl border border-[#6B7F4E]/40 bg-[#6B7F4E]/10 px-4 py-2.5 text-sm font-medium text-[#1F3D2E]">
                {notice}
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-5">
              <form
                onSubmit={handleAddBatch}
                className="space-y-3.5 rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm lg:col-span-2"
              >
                <h3 className="text-lg font-bold text-[#1F3D2E]">+ Add Another Batch</h3>
                <p className="text-xs text-[#5A4A3A]">
                  Bulk requests ke offline docs B-17 team ko diye jaate hain — individual students ko koi SMS/email nahi jata.
                </p>

                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#4C6A73]"
                >
                  <option value="Scholarship Form">Scholarship Form</option>
                  <option value="Admission Form">Admission Form</option>
                  <option value="Exam Form">Exam Form</option>
                </select>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    value={sessionYear}
                    onChange={(e) => setSessionYear(e.target.value)}
                    placeholder="Session (2026-27)"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#4C6A73]"
                  />
                  <input
                    required
                    type="number"
                    min={1}
                    value={studentCount}
                    onChange={(e) => setStudentCount(e.target.value)}
                    placeholder="Students"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#4C6A73]"
                  />
                </div>

                <input
                  required
                  value={batchCourse}
                  onChange={(e) => setBatchCourse(e.target.value)}
                  placeholder="Class / Course (e.g. BCA 1st Year)"
                  className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#4C6A73]"
                />

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={extraOption}
                    onChange={(e) => setExtraOption(e.target.value)}
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#4C6A73]"
                  >
                    <option value="Fresh">Fresh</option>
                    <option value="Renewal">Renewal</option>
                  </select>
                  <input
                    value={batchSemester}
                    onChange={(e) => setBatchSemester(e.target.value)}
                    placeholder="Semester / Section"
                    className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#4C6A73]"
                  />
                </div>

                <textarea
                  rows={2}
                  value={batchNotes}
                  onChange={(e) => setBatchNotes(e.target.value)}
                  placeholder="Notes / special instructions..."
                  className="w-full rounded-xl border border-[#A2B5A0] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#4C6A73]"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#4C6A73] py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? 'Adding Batch...' : '+ Add Batch Request'}
                </button>
              </form>

              <div className="rounded-3xl border border-[#A2B5A0]/45 bg-white p-6 shadow-sm lg:col-span-3">
                <h3 className="text-lg font-bold text-[#1F3D2E]">
                  All Submitted Batches ({college.batches?.length ?? 0})
                </h3>
                {!college.batches || college.batches.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-[#F8F7F4] p-4 text-sm text-[#5A4A3A]">
                    Abhi koi batch add nahi hua hai. Left form se pehla batch submit karein.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#A2B5A0]/40 text-xs uppercase text-[#5A4A3A]">
                          <th className="py-2 pr-3">Service</th>
                          <th className="py-2 pr-3">Course / Class</th>
                          <th className="py-2 pr-3">Type</th>
                          <th className="py-2 pr-3">Session</th>
                          <th className="py-2 text-right">Students</th>
                        </tr>
                      </thead>
                      <tbody>
                        {college.batches.map((batch) => (
                          <tr
                            key={batch.id}
                            className="border-b border-[#A2B5A0]/20 text-[#1F3D2E]"
                          >
                            <td className="py-3 pr-3 font-semibold">{batch.serviceType}</td>
                            <td className="py-3 pr-3">
                              {batch.courseName}
                              {batch.notes && (
                                <span className="block text-[11px] text-[#5A4A3A]">
                                  {batch.notes}
                                </span>
                              )}
                            </td>
                            <td className="py-3 pr-3">
                              <span className="rounded-full bg-[#DCC8A3]/50 px-2 py-0.5 text-xs font-medium">
                                {batch.extraOption || 'Fresh'}
                              </span>
                            </td>
                            <td className="py-3 pr-3 text-[#5A4A3A]">{batch.sessionYear}</td>
                            <td className="py-3 text-right font-bold text-[#4C6A73]">
                              {batch.studentCount}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
            <CollegeRecordsSection collegeId={college.id} institutionName={college.institutionName} />

          </div>
        )}
      </main>

      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F3D2E]/40 p-4"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7F4E]">
                  Required Documents
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#1F3D2E]">
                  {selectedService.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-lg bg-[#F8F7F4] px-2.5 py-1 text-sm font-bold text-[#5A4A3A] hover:bg-[#DCC8A3]/50"
              >
                ✕
              </button>
            </div>

            <ul className="mt-4 space-y-2">
              {parseDocs(selectedService.requiredDocuments).map((doc) => (
                <li
                  key={doc}
                  className="flex items-center gap-2.5 rounded-xl bg-[#F8F7F4] px-3 py-2 text-sm text-[#1F3D2E]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#6B7F4E] text-xs font-bold text-white">
                    ✓
                  </span>
                  <span>{doc}</span>
                </li>
              ))}
            </ul>

            {OFFICIAL_PORTALS[selectedService.slug] && (
              <p className="mt-4 rounded-xl bg-[#DCC8A3]/30 px-3 py-2 text-xs text-[#5A4A3A]">
                {OFFICIAL_PORTALS[selectedService.slug].helper}
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {OFFICIAL_PORTALS[selectedService.slug] && (
                <a
                  href={OFFICIAL_PORTALS[selectedService.slug].url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 rounded-xl border border-[#4C6A73] py-2.5 text-center text-sm font-semibold text-[#4C6A73] transition hover:bg-[#4C6A73] hover:text-white"
                >
                  Apply Yourself ↗
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedSlugs([selectedService.slug]);
                  setAppFormName('');
                  setSelectedService(null);
                  if (student) {
                    setView('student');
                  } else {
                    openAuthFor('student', 'register');
                  }
                }}
                className="flex-1 rounded-xl bg-[#1F3D2E] py-2.5 text-sm font-semibold text-white transition hover:bg-[#6B7F4E]"
              >
                Apply via B-17
              </button>
            </div>
          </div>
        </div>
      )}

      {communityModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F3D2E]/40 p-4"
          onClick={() => setCommunityModal(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7F4E]">
              Helping Hand · {WHATSAPP_COMMUNITIES[communityModal].subtitle}
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#1F3D2E]">
              {WHATSAPP_COMMUNITIES[communityModal].title}
            </h3>
            <p className="mt-2 text-sm text-[#5A4A3A]">
              {WHATSAPP_COMMUNITIES[communityModal].desc}
            </p>

            <div className="mt-5 flex justify-center">
              <CommunityQrImage
                src={WHATSAPP_COMMUNITIES[communityModal].qrPath}
                alt={WHATSAPP_COMMUNITIES[communityModal].title}
              />
            </div>

            <div className="mt-5 flex gap-2">
              {WHATSAPP_COMMUNITIES[communityModal].url ? (
                <a
                  href={WHATSAPP_COMMUNITIES[communityModal].url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 rounded-xl bg-[#1F3D2E] py-2.5 text-sm font-semibold text-white hover:bg-[#6B7F4E]"
                >
                  Open WhatsApp ↗
                </a>
              ) : (
                <span className="flex-1 rounded-xl bg-[#DCC8A3]/45 py-2.5 text-sm font-semibold text-[#5A4A3A]">
                  Link Coming Soon
                </span>
              )}
              <button
                type="button"
                onClick={() => setCommunityModal(null)}
                className="rounded-xl border border-[#A2B5A0] px-4 py-2.5 text-sm font-medium text-[#5A4A3A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {forgotOpen && (
        <ForgotPasswordModal defaultRole={role} onClose={() => setForgotOpen(false)} />
      )}
    </div>
  );
}