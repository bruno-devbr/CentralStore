import { ErrorInterface } from "@/types/error";
import { AuthError } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { ZodError, flattenError } from "zod";
import { AppError } from "../errors/AppError";

// Converts application errors into standardized API responses.
export function getError(error: unknown): NextResponse<ErrorInterface> {
  // Default response for unexpected or unhandled errors.
  let errorObj: ErrorInterface = {
    success: false,
    error: {
      message: "An unexpected error occurred",
      code: "INTERNAL_SERVER_ERROR",
      status: 500,
    },
  };

  // Handles Zod validation errors and includes field-specific details.
  if (error instanceof ZodError) {
    errorObj = {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request data",
        details: flattenError(error).fieldErrors,
        status: 422,
      },
    };
  }

  // Handles authentication errors returned by Supabase Auth.
  if (error instanceof AuthError) {
    errorObj = {
      success: false,
      error: {
        code: "AUTHENTICATION_ERROR",
        message: error.message,
        status: 400,
      },
    };
  }

  // Handle AppError for generic errors
  if (error instanceof AppError) {
    errorObj = {
      success: false,
      error: {
        message: error.message,
        code: error.code,
        status: error.status,
        details: error.details,
      },
    };
  }

  // Returns a consistent JSON response using the corresponding HTTP status.
  return NextResponse.json(errorObj, {
    status: errorObj.error.status,
  });
}
