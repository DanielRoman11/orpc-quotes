import { toError, toPayload } from "./errors.js";

type ToErrorArg = number | string | { code?: number; message?: string };

export async function to<T>(
  promise: Promise<T>,
  error?: ToErrorArg,
): Promise<T> {
  try {
    return await promise;
  } catch (thrown) {
    throw toPayload(toError(thrown), normalize(error));
  }
}

export function safe<T>(fn: () => T, error?: ToErrorArg): T {
  try {
    return fn();
  } catch (thrown) {
    throw toPayload(toError(thrown), normalize(error));
  }
}

function normalize(error?: ToErrorArg): { code?: number; message?: string } {
  if (error === undefined || error === null) return {};
  if (typeof error === "number") return { code: error };
  if (typeof error === "string") return { message: error };
  return error;
}
