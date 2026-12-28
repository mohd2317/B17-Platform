export const API_BASE = 'http://localhost:8080/api';

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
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

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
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

  registerStudent: (payload: {
    fullName: string;
    fatherName: string;
    mobile: string;
    course: string;
    email: string;
    password: string;
  }) =>
    request<Student>('/students/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginStudent: (email: string, password: string) =>
    request<Student>('/students/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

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

  registerCollege: (payload: {
    institutionName: string;
    institutionType: string;
    udiseCode: string;
    mobile: string;
    email: string;
    password: string;
  }) =>
    request<College>('/colleges/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginCollege: (email: string, password: string) =>
    request<College>('/colleges/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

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
