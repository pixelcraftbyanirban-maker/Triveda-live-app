import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  details?: unknown
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status }
  );
}

export function validationError(zodError: ZodError): NextResponse<ApiErrorBody> {
  return jsonError(
    422,
    "VALIDATION_ERROR",
    "Request validation failed",
    zodError.flatten()
  );
}
