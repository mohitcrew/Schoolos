export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080/api/v1";

export interface SessionState {
  token: string;
  tenantId: string;
  tenantCode: string;
  userId: string;
  activeRole: string;
  activeCampusId?: string;
  roles?: string[];
  bootstrapMeta?: {
    schoolId: string;
    campusId: string;
    academicYearId: string;
    gradeId: string;
    sectionId: string;
    subjectId: string;
    feePlanId: string;
    sampleStudentId: string;
    sampleStaffId: string;
    sampleRouteId: string;
    accounts?: Record<string, string>;
  };
}

const SESSION_KEY = "sos_session";
const OFFLINE_QUEUE_KEY = "sos_offline_attendance_queue";

export function getSession(): SessionState | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionState;
  } catch {
    return null;
  }
}

export function saveSession(state: SessionState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(state));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(OFFLINE_QUEUE_KEY);
}

export interface OfflineAttendanceEvent {
  studentId: string;
  studentName?: string;
  sectionId: string;
  attendanceDate: string;
  sessionType: string;
  status: string;
  clientEventId: string;
  clientUpdatedAt: string;
  remarks?: string;
}

export function getOfflineQueue(): OfflineAttendanceEvent[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as OfflineAttendanceEvent[];
  } catch {
    return [];
  }
}

export function enqueueOfflineAttendance(event: OfflineAttendanceEvent) {
  const queue = getOfflineQueue().filter(
    (e) =>
      !(
        e.studentId === event.studentId &&
        e.attendanceDate === event.attendanceDate &&
        e.sessionType === event.sessionType
      )
  );
  queue.push(event);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  return queue;
}

export function clearOfflineQueue() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(OFFLINE_QUEUE_KEY);
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const session = getSession();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (session?.token) {
    headers["Authorization"] = `Bearer ${session.token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const json = await res.json();
  if (!res.ok || json.ok === false) {
    const msg = json?.error?.message || `HTTP ${res.status}`;
    const code = json?.error?.code || "API_ERROR";
    const err = new Error(`${code}: ${msg}`);
    (err as Error & { code?: string; status?: number }).code = code;
    (err as Error & { code?: string; status?: number }).status = res.status;
    throw err;
  }
  return json.data as T;
}
