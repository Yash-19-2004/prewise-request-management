
import { supabase } from "./supabase";
import type { Request, RequestStatus } from "../types/request";

type DatabaseRequest = {
  id: string;
  title: string;
  description: string;
  status: RequestStatus;
  created_by: string;
  category: string | null;
  priority: "Low" | "Medium" | "High" | null;
  summary: string | null;
};

function formatRequest(row: DatabaseRequest): Request {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdBy: row.created_by,
    category: row.category,
    priority: row.priority,
    summary: row.summary,
  };
}

export async function getRequests(): Promise<Request[]> {
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data as DatabaseRequest[]).map(formatRequest);
}

export async function createRequest(
  title: string,
  description: string,
  createdBy: string,
  category: string | null = null,
  priority: "Low" | "Medium" | "High" | null = null,
  summary: string | null = null
): Promise<Request> {
  const { data, error } = await supabase
    .from("requests")
    .insert({
      title,
      description,
      created_by: createdBy,
      status: "Draft",
      category,
      priority,
      summary,
    })
    .select()
    .single();

  if (error) throw error;

  return formatRequest(data as DatabaseRequest);
}

export async function updateRequestStatus(
  id: string,
  status: RequestStatus
): Promise<Request | null> {
  const { data: existing, error: fetchError } = await supabase
    .from("requests")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError) {
    if (fetchError.code === "PGRST116") return null;
    throw fetchError;
  }

  const allowedTransitions: Record<RequestStatus, RequestStatus[]> = {
    Draft: ["Submitted", "Cancelled"],
    Submitted: ["Approved", "Rejected", "Cancelled"],
    Approved: [],
    Rejected: [],
    Cancelled: [],
  };

  if (!allowedTransitions[existing.status as RequestStatus].includes(status)) {
    return null;
  }

  const { data, error } = await supabase
    .from("requests")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return formatRequest(data as DatabaseRequest);
}
