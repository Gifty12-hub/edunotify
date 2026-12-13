export type Channel = "sms" | "whatsapp" | "email";
export type Language = "en" | "tw" | "ga" | "ee" | "dag";
export type SchoolLevel = "Basic" | "JHS" | "SHS";

export const languageLabel: Record<Language, string> = {
  en: "English",
  tw: "Twi",
  ga: "Ga",
  ee: "Ewe",
  dag: "Dagbani",
};

export interface ParentInfo {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
  preferredChannel: Channel;
  preferredLanguage?: Language;
  sendListenLink?: boolean;
}

export interface StudentRecord {
  _id: string;
  fullName: string;
  studentId?: string;
  className: string;
  schoolLevel?: SchoolLevel;
  parent: ParentInfo;
}

export interface SchoolUser {
  _id: string;
  fullName: string;
  email: string;
  role: "admin" | "teacher";
  assignedClasses: string[];
  assignedSubjects: string[];
}

export interface AssessmentRecord {
  _id: string;
  subject: string;
  title: string;
  category: "assessment" | "assignment";
  score: number;
  maxScore: number;
  date: string;
  term: string;
  academicYear: string;
  remarks?: string;
  student: Pick<StudentRecord, "_id" | "fullName" | "studentId" | "className" | "schoolLevel">;
}

export interface PortalAssessment {
  _id: string;
  subject: string;
  title: string;
  category: "assessment" | "assignment";
  score: number;
  maxScore: number;
  date: string;
  term: string;
  academicYear: string;
  remarks?: string;
}

export interface NotificationRecord {
  _id: string;
  message: string;
  channel: Channel;
  status: "pending" | "sent" | "failed";
  kind: "message" | "results" | "broadcast";
  aiGenerated?: boolean;
  language?: string;
  error?: string;
  createdAt: string;
  student?: { fullName: string; className: string } | null;
  parent?: { fullName: string } | null;
}

export interface ResultRecord {
  _id: string;
  subject: string;
  score: number;
  student: { _id: string; fullName: string; className: string };
}

export interface StatsResponse {
  students: number;
  parents: number;
  resultsRecorded: number;
  notifications: { sent: number; failed: number; pending: number };
  sentByChannel: Record<Channel, number>;
  recent: NotificationRecord[];
}

export interface OrganizationStatsResponse {
  schools: { total: number; active: number; inactive: number };
  byPlan: Record<"free" | "basic" | "premium", number>;
  recent: {
    id: string;
    name: string;
    region: string;
    town: string;
    plan: "free" | "basic" | "premium";
    isActive: boolean;
    createdAt: string;
  }[];
}

export interface BulkSendSummary {
  total: number;
  sent: number;
  failed: number;
}

export interface ResultsNotifySummary extends BulkSendSummary {
  skippedNoResults: number;
}

export interface PortalTerm {
  academicYear: string;
  term: string;
  average: number;
  results: { subject: string; score: number; remarks?: string }[];
}

export interface PortalChild {
  id: string;
  fullName: string;
  className: string;
  school?: string;
  terms: PortalTerm[];
  assessments?: PortalAssessment[];
}

export interface PortalMessage {
  _id: string;
  message: string;
  channel: Channel;
  kind: string;
  createdAt: string;
  student?: { fullName: string } | null;
}

export interface ResultsPreview {
  message: string;
  aiGenerated: boolean;
  language: string;
}

export interface ParentAccount {
  email: string;
  tempPassword: string;
  reset: boolean;
}

export interface UploadSkippedRow {
  row: number;
  name: string;
  reason: string;
}

export interface UploadSkippedCell {
  row: number;
  name: string;
  subject: string;
  reason: string;
}

export interface UploadResultsSummary {
  saved: number;
  skippedRows: UploadSkippedRow[];
  skippedCells: UploadSkippedCell[];
}
