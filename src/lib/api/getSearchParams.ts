import { SearchParamsInterface } from "@/types/searchParams";
import { NextRequest } from "next/server";

function parsed<T>(
  req: NextRequest,
  name: string,
  parse: (value: string) => T,
): T | null {
  const value = req.nextUrl.searchParams.get(name);
  return value === null ? null : parse(value);
}

export function getSearchParams(req: NextRequest): SearchParamsInterface {
  return {
    code: parsed(req, "code", (value) => value) ?? "",
    next: parsed(req, "next", (value) => value) ?? "",
  };
}
