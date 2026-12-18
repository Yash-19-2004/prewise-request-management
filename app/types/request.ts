export type RequestStatus =
  | "Draft"
  | "Submitted"
  | "Approved"
  | "Rejected"
  | "Cancelled";

export type Request = {
  id: string;
  title: string;
  description: string;
  status: RequestStatus;
  createdBy: string;
  category: string | null;
  priority: "Low" | "Medium" | "High" | null;
  summary: string | null;
};