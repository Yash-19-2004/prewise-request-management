
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  getRequests,
  createRequest,
  updateRequestStatus,
} from "../../lib/requests";

import { createRequestSchema } from "../../lib/validations";

const requestBodySchema = createRequestSchema.extend({
  createdBy: z.string().trim().min(1, "Creator is required"),
  category: z.string().nullable().optional(),
  priority: z.enum(["Low", "Medium", "High"]).nullable().optional(),
  summary: z.string().nullable().optional(),
});

const updateBodySchema = z.object({
  id: z.string().min(1, "Request ID is required"),
  status: z.enum(["Submitted", "Approved", "Rejected", "Cancelled"]),
  role: z.enum(["Creator", "Reviewer"]),
  user: z.string().trim().min(1, "User is required"),
});

// GET: Fetch all requests
export async function GET() {
  try {
    const requests = await getRequests();

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("GET requests error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}

// POST: Create request
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = requestBodySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      createdBy,
      category,
      priority,
      summary,
    } = validation.data;

    const newRequest = await createRequest(
      title,
      description,
      createdBy,
      category ?? null,
      priority ?? null,
      summary ?? null
    );

    return NextResponse.json(
      { success: true, data: newRequest },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST request error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create request" },
      { status: 500 }
    );
  }
}

// PATCH: Update request status
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = updateBodySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { id, status, role, user } = validation.data;

    const requests = await getRequests();
    const existingRequest = requests.find(
      (request) => request.id === id
    );

    if (!existingRequest) {
      return NextResponse.json(
        { success: false, message: "Request not found" },
        { status: 404 }
      );
    }

    if (role === "Creator") {
      if (existingRequest.createdBy !== user) {
        return NextResponse.json(
          { success: false, message: "You cannot modify this request" },
          { status: 403 }
        );
      }

      if (status !== "Submitted" && status !== "Cancelled") {
        return NextResponse.json(
          { success: false, message: "Creator cannot perform this action" },
          { status: 403 }
        );
      }
    }

    if (role === "Reviewer") {
      if (status !== "Approved" && status !== "Rejected") {
        return NextResponse.json(
          { success: false, message: "Reviewer cannot perform this action" },
          { status: 403 }
        );
      }
    }

    const updatedRequest = await updateRequestStatus(id, status);

    if (!updatedRequest) {
      return NextResponse.json(
        { success: false, message: "Invalid status transition" },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedRequest,
    });
  } catch (error) {
    console.error("PATCH request error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update request" },
      { status: 500 }
    );
  }
}
