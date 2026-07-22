export interface Report {
  id: string;
  type: "plagiarism" | "spam" | "inappropriate" | "fake_account" | "other";
  targetTitle: string;
  targetType: "project" | "user";
  reportedBy: string;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

// In-memory state for demo purposes
let reports: Report[] = [
  {
    id: "rpt_1",
    type: "plagiarism",
    targetTitle: "NLP Sentiment Analysis Bot",
    targetType: "project",
    reportedBy: "Rahul Sharma",
    reason: "This project appears to be copied from a GitHub repository without proper attribution.",
    status: "open",
    createdAt: "2025-05-09T14:30:00Z"
  },
  {
    id: "rpt_2",
    type: "fake_account",
    targetTitle: "Amit Kumar",
    targetType: "user",
    reportedBy: "System (Auto-detected)",
    reason: "Suspicious login patterns and multiple failed payment attempts detected.",
    status: "open",
    createdAt: "2025-05-08T09:15:00Z"
  },
  {
    id: "rpt_3",
    type: "spam",
    targetTitle: "Flutter Food Delivery App",
    targetType: "project",
    reportedBy: "Sneha Reddy",
    reason: "Project description contains promotional spam links to unrelated services.",
    status: "resolved",
    createdAt: "2025-05-07T16:45:00Z"
  },
  {
    id: "rpt_4",
    type: "inappropriate",
    targetTitle: "Arduino Smart Irrigation",
    targetType: "project",
    reportedBy: "Priya Patel",
    reason: "Misleading project images that don't match the actual deliverable.",
    status: "dismissed",
    createdAt: "2025-05-06T11:20:00Z"
  },
];

export const getAllReports = (): Report[] => {
  return [...reports];
};

export const updateReportStatus = (id: string, status: Report["status"]): Report | undefined => {
  const index = reports.findIndex(r => r.id === id);
  if (index !== -1) {
    reports[index] = { ...reports[index], status };
    return reports[index];
  }
  return undefined;
};
