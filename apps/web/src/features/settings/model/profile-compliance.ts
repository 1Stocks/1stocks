export const complianceStatuses = ["verified", "review", "us-person", "indicia"] as const;

export type ComplianceStatus = (typeof complianceStatuses)[number];

export type ComplianceTone = "success" | "warning" | "destructive";

export type ComplianceCheckId = "statement" | "location" | "indicia" | "document";

export type ComplianceCheck = {
  id: ComplianceCheckId;
  tone: "pass" | "warn" | "fail";
  detail:
    | "notUsPerson"
    | "indonesia"
    | "notFound"
    | "foundConfirmed"
    | "verifiedKtp"
    | "inReview"
    | "usCitizenship";
};

export type ComplianceView = {
  status: ComplianceStatus;
  summary: "verified" | "review" | "rejected";
  summaryTone: ComplianceTone;
  blocked: boolean;
  checks: readonly ComplianceCheck[];
};

const passedChecks = {
  statement: { id: "statement", tone: "pass", detail: "notUsPerson" },
  location: { id: "location", tone: "pass", detail: "indonesia" },
  indiciaClear: { id: "indicia", tone: "pass", detail: "notFound" },
  indiciaConfirmed: { id: "indicia", tone: "pass", detail: "foundConfirmed" },
  documentVerified: { id: "document", tone: "pass", detail: "verifiedKtp" },
  documentReview: { id: "document", tone: "warn", detail: "inReview" },
  documentUs: { id: "document", tone: "fail", detail: "usCitizenship" },
} as const satisfies Record<string, ComplianceCheck>;

const views: Record<ComplianceStatus, ComplianceView> = {
  verified: {
    status: "verified",
    summary: "verified",
    summaryTone: "success",
    blocked: false,
    checks: [
      passedChecks.statement,
      passedChecks.location,
      passedChecks.indiciaClear,
      passedChecks.documentVerified,
    ],
  },
  review: {
    status: "review",
    summary: "review",
    summaryTone: "warning",
    blocked: false,
    checks: [
      passedChecks.statement,
      passedChecks.location,
      passedChecks.indiciaClear,
      passedChecks.documentReview,
    ],
  },
  "us-person": {
    status: "us-person",
    summary: "rejected",
    summaryTone: "destructive",
    blocked: true,
    checks: [
      passedChecks.statement,
      passedChecks.location,
      passedChecks.indiciaClear,
      passedChecks.documentUs,
    ],
  },
  indicia: {
    status: "indicia",
    summary: "verified",
    summaryTone: "success",
    blocked: false,
    checks: [
      passedChecks.statement,
      passedChecks.location,
      passedChecks.indiciaConfirmed,
      passedChecks.documentVerified,
    ],
  },
};

function isComplianceStatus(value: string): value is ComplianceStatus {
  return complianceStatuses.some((status) => status === value);
}

export function parseComplianceStatus(value: string | undefined): ComplianceStatus {
  if (value && isComplianceStatus(value)) return value;
  return "verified";
}

export function complianceView(status: ComplianceStatus) {
  return views[status];
}

/** Mock identity facts until a compliance API exists. The signed-in name and email stay on the session. */
export const profileComplianceMock = {
  birthDate: "1994-03-12T00:00:00+07:00",
  country: "ID",
} as const;
