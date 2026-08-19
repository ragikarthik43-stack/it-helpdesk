export type Role = "employee" | "support" | "manager";

export type TicketStatus = "open" | "in_progress" | "waiting" | "resolved";
export type Priority = "low" | "medium" | "high" | "critical";
export type Category =
  | "Network"
  | "Hardware"
  | "Access"
  | "Software"
  | "Email"
  | "Printer"
  | "Security";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
};

export type Diagnosis = {
  summary: string;
  likelyCause: string;
  category: Category;
  suggestedPriority: Priority;
  confidence: number;
  steps: string[];
  estimatedMinutes: number;
};

export type Comment = {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
};

export type Ticket = {
  id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  status: TicketStatus;
  requesterId: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
  diagnosis: Diagnosis | null;
  comments: Comment[];
};
