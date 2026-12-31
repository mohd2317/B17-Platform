export const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) || 'http://localhost:8080/api';

const TOKEN_KEY = 'b17_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export interface ServiceItem {
  id: number;
  slug: string;
  name: string;
  category?: string;
  description?: string;
  requiredDocuments?: string;
}

export interface Student {
  id: number;
  fullName: string;
  fatherName?: string;
  mobile?: string;
  course?: string;
  email: string;
}

export interface StudentApplication {
  id: number;
  serviceSlug: string;
  formName: string;
  trackingCode: string;
  status: string;
  notes?: string;
  createdAt?: string;
}

export interface CollegeBatch {
  id: number;
  serviceType: string;
  sessionYear: string;
  courseName: string;
  studentCount: number;
  extraOption?: string;
  notes?: string;
  status?: string;
  createdAt?: string;
}

export interface College {
  id: number;
  institutionName: string;
  institutionType: string;
  udiseCode?: string;
  email: string;
  mobile?: string;
  batches?: CollegeBatch[];
}

interface StudentAuthResponse {
  token: string;
  student: Student;
}

interface CollegeAuthResponse {
  token: string;
  college: College;
}

interface OtpSendResponse {
  sent: boolean;
  message: string;
}

interface OtpVerifyResponse {
  verified: boolean;
  message: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const text = await res.text();
      if (text) {
        try {
          const parsed = JSON.parse(text) as { message?: string; error?: string };
          message = parsed.message || parsed.error || text;
        } catch {
          message = text;
        }
      }
    } catch {
      // keep default message
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  getServices: () => request<ServiceItem[]>('/services'),

  getServiceBySlug: (slug: string) =>
    request<ServiceItem>(`/services/${encodeURIComponent(slug)}`),

  sendOtp: (email: string, turnstileToken: string) =>
    request<OtpSendResponse>('/otp/send', {
      method: 'POST',
      headers: { 'X-Turnstile-Token': turnstileToken },
      body: JSON.stringify({ email }),
    }),

  verifyOtp: (email: string, otp: string) =>
    request<OtpVerifyResponse>('/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  registerStudent: async (
    payload: {
      fullName: string;
      fatherName: string;
      mobile: string;
      course: string;
      email: string;
      password: string;
    },
    turnstileToken: string
  ): Promise<Student> => {
    const data = await request<StudentAuthResponse>('/students/register', {
      method: 'POST',
      headers: { 'X-Turnstile-Token': turnstileToken },
      body: JSON.stringify(payload),
    });
    tokenStore.set(data.token);
    return data.student;
  },

  loginStudent: async (
    email: string,
    password: string,
    turnstileToken: string
  ): Promise<Student> => {
    const data = await request<StudentAuthResponse>('/students/login', {
      method: 'POST',
      headers: { 'X-Turnstile-Token': turnstileToken },
      body: JSON.stringify({ email, password }),
    });
    tokenStore.set(data.token);
    return data.student;
  },

  getStudentApps: (studentId: number) =>
    request<StudentApplication[]>(`/students/${studentId}/applications`),

  submitStudentApp: (payload: {
    studentId: number;
    serviceSlug: string;
    formName: string;
    notes: string;
  }) =>
    request<StudentApplication>('/students/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  trackApplication: (trackingCode: string) =>
    request<StudentApplication>(
      `/students/applications/track/${encodeURIComponent(trackingCode.trim())}`
    ),

  registerCollege: async (
    payload: {
      institutionName: string;
      institutionType: string;
      udiseCode: string;
      mobile: string;
      email: string;
      password: string;
    },
    turnstileToken: string
  ): Promise<College> => {
    const data = await request<CollegeAuthResponse>('/colleges/register', {
      method: 'POST',
      headers: { 'X-Turnstile-Token': turnstileToken },
      body: JSON.stringify(payload),
    });
    tokenStore.set(data.token);
    return data.college;
  },

  loginCollege: async (
    email: string,
    password: string,
    turnstileToken: string
  ): Promise<College> => {
    const data = await request<CollegeAuthResponse>('/colleges/login', {
      method: 'POST',
      headers: { 'X-Turnstile-Token': turnstileToken },
      body: JSON.stringify({ email, password }),
    });
    tokenStore.set(data.token);
    return data.college;
  },

  getCollege: (collegeId: number) => request<College>(`/colleges/${collegeId}`),

  addCollegeBatch: (
    collegeId: number,
    payload: {
      serviceType: string;
      sessionYear: string;
      courseName: string;
      studentCount: number;
      extraOption: string;
      notes: string;
    }
  ) =>
    request<CollegeBatch>(`/colleges/${collegeId}/batches`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
