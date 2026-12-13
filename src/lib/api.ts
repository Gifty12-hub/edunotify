// src/lib/api.ts
// Shared fetch wrapper for every real call to edunotify-backend.
// Reads the stored session (written by AuthContext.setSession) and
// attaches it as a Bearer token automatically, so callers never have
// to think about auth headers.

import type {
  AnnouncementRecord, AssessmentNotification, AssessmentRecord, Channel, Language, MedicalStudent, NotificationRecord, PortalChild, PortalMessage, ResultsPreview, ParentAccount, ResultRecord, SchoolFeeRecord, SchoolLevel, SchoolUser, StatsResponse, StudentMedicalRecord, StudentRecord, BulkSendSummary, ResultsNotifySummary, UploadResultsSummary, OrganizationStatsResponse,
} from "../types/api";

const API_URL = import.meta.env.VITE_API_URL || "https://edunotify-backend.onrender.com/api";
const STORAGE_KEY = "edunotify_session";

interface StoredSession {
  tokens?: { accessToken?: string };
}

function getStoredToken(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    return parsed.tokens?.accessToken ?? null;
  } catch {
    // Corrupt localStorage. Treat as "no token" rather than crash the call.
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Skip attaching the Authorization header (login/register calls). */
  skipAuth?: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Wraps fetch() with: the API base URL, JSON headers, automatic Bearer
 * token attachment, and consistent error handling (the backend's
 * `{ error: "..." }` shape becomes a thrown Error with that message).
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { skipAuth, body, headers, ...rest } = options;
  const token = skipAuth ? null : getStoredToken();

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }

  // 204 No Content has no body to parse.
  const payload = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message = (payload as { error?: string } | null)?.error || `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

/** Sends the next user message to the server-side AI integration. */
export function sendChatMessage(message: string, history: ChatMessage[] = [], isPublic = false) {
  // Visitors who are not signed in use the public assistant. It cannot see any school data.
  return apiFetch<{ reply: string }>(isPublic ? "/chat/public" : "/chat", {
    method: "POST",
    skipAuth: isPublic,
    body: { message, history },
  });
}

export function sendContactMessage(body: { name: string; email: string; message: string }) {
  return apiFetch<{ message: string }>("/contact", {
    method: "POST",
    skipAuth: true,
    body,
  });
}

export function getStudents() {
  return apiFetch<{ students: StudentRecord[] }>("/students");
}

export function createStudent(body: {
  fullName: string;
  studentId: string;
  className: string;
  schoolLevel: SchoolLevel;
  parent: { fullName: string; phone: string; email?: string; preferredChannel: Channel; preferredLanguage: Language; sendListenLink: boolean };
}) {
  return apiFetch<{ student: StudentRecord }>("/students", { method: "POST", body });
}

export function updateStudent(studentId: string, body: {
  fullName: string;
  studentId: string;
  className: string;
  schoolLevel: SchoolLevel;
}) {
  return apiFetch<{ student: StudentRecord }>(`/students/${studentId}`, { method: "PATCH", body });
}

export function getTeachers() {
  return apiFetch<{ users: SchoolUser[] }>("/auth/users");
}

export function createTeacher(body: {
  fullName: string;
  email: string;
  password: string;
  assignedClasses: string[];
  assignedSubjects: string[];
}) {
  return apiFetch<{ user: SchoolUser }>("/auth/users", { method: "POST", body });
}

export function updateTeacherAssignments(userId: string, body: {
  assignedClasses: string[];
  assignedSubjects: string[];
}) {
  return apiFetch<{ user: SchoolUser }>(`/auth/users/${userId}`, { method: "PATCH", body });
}

export function getAssessments(params: { className?: string; studentId?: string }) {
  const q = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])))
  );
  return apiFetch<{ assessments: AssessmentRecord[] }>(`/assessments?${q.toString()}`);
}

export function createAssessment(body: {
  studentId: string;
  subject: string;
  title: string;
  category: "assessment" | "assignment" | "quiz" | "classwork" | "homework";
  score: number;
  maxScore: number;
  date: string;
  term: string;
  academicYear: string;
  remarks?: string;
  notifyParent?: boolean;
}) {
  return apiFetch<{ assessment: AssessmentRecord; notification?: AssessmentNotification }>("/assessments", { method: "POST", body });
}

export function getMedicalRecords(className?: string) {
  const q = className ? `?className=${encodeURIComponent(className)}` : "";
  return apiFetch<{ records: MedicalStudent[] }>(`/medical${q}`);
}

export function saveMedicalRecord(studentId: string, body: StudentMedicalRecord) {
  return apiFetch<{ record: StudentMedicalRecord }>(`/medical/${studentId}`, { method: "PUT", body });
}

export function getSchoolFees() {
  return apiFetch<{ fees: SchoolFeeRecord[] }>("/fees");
}

export function createSchoolFee(body: {
  studentId: string;
  title: string;
  amount: number;
  academicYear: string;
  term?: string;
  dueDate?: string;
}) {
  return apiFetch<{ fee: SchoolFeeRecord }>("/fees", { method: "POST", body });
}

export function recordFeePayment(feeId: string, body: {
  amount: number;
  method: "cash" | "bank" | "mobile_money";
  reference?: string;
}) {
  return apiFetch<{ fee: SchoolFeeRecord }>(`/fees/${feeId}/payments`, { method: "POST", body });
}

export function startFeeCheckout(feeId: string) {
  return apiFetch<{ authorizationUrl: string; reference: string }>(`/fees/${feeId}/checkout`, { method: "POST" });
}

export function verifyFeePayment(reference: string) {
  const q = new URLSearchParams({ reference });
  return apiFetch<{ status: "paid" | "pending" | "failed" }>(`/fees/verify?${q.toString()}`);
}

export function getPortalFees() {
  return apiFetch<{ fees: SchoolFeeRecord[] }>("/portal/fees");
}

export function createAnnouncement(body: {
  title: string;
  message: string;
  className?: string;
  translate: boolean;
}) {
  return apiFetch<{ announcement: AnnouncementRecord }>("/announcements", { method: "POST", body });
}

export function getAnnouncements() {
  return apiFetch<{ announcements: AnnouncementRecord[] }>("/announcements");
}

export function getPortalAnnouncements() {
  return apiFetch<{ announcements: AnnouncementRecord[] }>("/portal/announcements");
}

export function sendNotification(studentId: string, message: string) {
  // sentBy is derived server-side from the authenticated user, not sent here.
  return apiFetch<{ notification: NotificationRecord }>("/notifications", {
    method: "POST",
    body: { studentId, message },
  });
}

export function broadcastNotification(message: string, className?: string, translate = false) {
  return apiFetch<BulkSendSummary>("/notifications/broadcast", {
    method: "POST",
    body: { message, className: className || undefined, translate },
  });
}

export function getNotifications() {
  return apiFetch<{ notifications: NotificationRecord[] }>("/notifications");
}

export function getStats() {
  return apiFetch<StatsResponse>("/stats");
}

export function getOrganizationStats() {
  return apiFetch<OrganizationStatsResponse>("/stats/organization");
}

export function getResults(params: { className?: string; term: string; academicYear: string }) {
  const q = new URLSearchParams(params as Record<string, string>);
  return apiFetch<{ results: ResultRecord[] }>(`/results?${q.toString()}`);
}

export function saveResults(body: {
  term: string;
  academicYear: string;
  entries: { studentId: string; subject: string; score: number }[];
}) {
  return apiFetch<{ saved: number }>("/results/bulk", { method: "POST", body });
}

export function notifyResults(body: { term: string; academicYear: string; className: string; useAi: boolean }) {
  return apiFetch<ResultsNotifySummary>("/results/notify", { method: "POST", body });
}

export function sendReportCards(body: { term: string; academicYear: string; className: string }) {
  return apiFetch<ResultsNotifySummary>("/results/report-cards", { method: "POST", body });
}

export function previewResults(body: { studentId: string; term: string; academicYear: string; useAi: boolean }) {
  return apiFetch<ResultsPreview>("/results/preview", { method: "POST", body });
}

export function createParentAccount(parentId: string, email?: string) {
  return apiFetch<ParentAccount>(`/parents/${parentId}/account`, { method: "POST", body: { email } });
}

export function getPortalChildren() {
  return apiFetch<{ children: PortalChild[] }>("/portal/children");
}

export function getPortalMessages() {
  return apiFetch<{ messages: PortalMessage[] }>("/portal/messages");
}

export function changePassword(currentPassword: string, newPassword: string) {
  return apiFetch<{ ok: boolean }>("/auth/change-password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });
}

/** Audio the backend made, ready to play, plus the exact words that are spoken. */
export interface AudioResult {
  url: string;
  text: string;
}

async function fetchAudio(path: string, body?: unknown): Promise<AudioResult> {
  const token = getStoredToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(payload?.error || `Request failed (${response.status})`, response.status);
  }
  const spoken = response.headers.get("X-Spoken-Text");
  return {
    url: URL.createObjectURL(await response.blob()),
    text: spoken ? decodeURIComponent(spoken) : "",
  };
}

/** Teacher hears a message in the parent's language before sending it. */
export function previewVoice(studentId: string, text: string) {
  return fetchAudio("/voice/preview", { studentId, text });
}

/** Hear a message that was already sent. Works for staff and for the parent it was sent to. */
export function getNotificationAudio(notificationId: string) {
  return fetchAudio(`/voice/notification/${notificationId}`);
}

/** Downloads a blank CSV of the class roster with one column per subject, ready to fill in. */
export async function downloadResultsTemplate(params: { className: string; subjects: string[] }) {
  const token = getStoredToken();
  const q = new URLSearchParams({ className: params.className, subjects: params.subjects.join(",") });
  let response: Response;
  try {
    response = await fetch(`${API_URL}/results/template?${q.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(payload?.error || `Request failed (${response.status})`, response.status);
  }
  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = /filename="([^"]+)"/.exec(disposition);
  return { url: URL.createObjectURL(blob), filename: match?.[1] ?? "results-template.csv" };
}

/** Uploads a filled-in results CSV for one class, term and year. */
export async function uploadResults(
  file: File,
  body: { term: string; academicYear: string; className: string; subjects: string[] }
) {
  const token = getStoredToken();
  const form = new FormData();
  form.append("file", file);
  form.append("term", body.term);
  form.append("academicYear", body.academicYear);
  form.append("className", body.className);
  form.append("subjects", body.subjects.join(","));
  let response: Response;
  try {
    response = await fetch(`${API_URL}/results/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError((payload as { error?: string } | null)?.error || `Request failed (${response.status})`, response.status);
  }
  return payload as UploadResultsSummary;
}
