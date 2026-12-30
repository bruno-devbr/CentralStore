import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError, PostgrestError } from "@supabase/supabase-js";
import { AppError } from "../errors/app-error";

export function getError(error: unknown) {
  // AppError
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
        },
      },
      { status: error.status },
    );
  }

  // ZodError
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request data.",
          issues: error.issues.map((issue) => ({
            path: issue.path,
            message: issue.message,
          })),
        },
      },
      { status: 400 },
    );
  }

  // AuthError
  if (error instanceof AuthError) {
    return NextResponse.json(
      {
        error: {
          code: error.code ?? "AUTHENTICATION_ERROR",
          message: error.message,
        },
      },
      { status: error.status ?? 500 },
    );
  }

  // PostgrestError
  if (error instanceof PostgrestError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
        },
      },
      { status: 500 },
    );
  }

  // Default error
  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred.",
      },
    },
    { status: 500 },
  );
}
