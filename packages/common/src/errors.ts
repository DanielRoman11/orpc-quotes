import { status } from "@grpc/grpc-js";
import { ORPCError } from "@orpc/client";

export type Ok<T> = { ok: true; value: T; error: null };
export type Err<E> = { ok: false; value: null; error: E };
export type Result<T, E = Error> = Ok<T> | Err<E>;

export interface GrpcServiceError {
  kind: "grpc";
  code: number;
  message: string;
  details?: string;
  cause?: unknown;
}

export interface OrpcServiceError {
  kind: "orpc";
  code: string;
  status: number;
  message: string;
  defined?: boolean;
  data?: unknown;
  cause?: unknown;
}

export interface UnknownServiceError {
  kind: "unknown";
  message: string;
  cause?: unknown;
}

export type ServiceError =
  | GrpcServiceError
  | OrpcServiceError
  | UnknownServiceError;

export interface GrpcPayload {
  code: number;
  message: string;
  details?: string;
  cause?: unknown;
}

const grpcCodes = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16,
]);

interface GrpcLike {
  code: number;
  message: string;
  details?: string;
}

function isGrpcLike(thrown: unknown): thrown is GrpcLike {
  return (
    typeof thrown === "object" &&
    thrown !== null &&
    typeof (thrown as { code?: unknown }).code === "number" &&
    grpcCodes.has((thrown as { code: number }).code) &&
    typeof (thrown as { message?: unknown }).message === "string"
  );
}

function isOrpcLike(thrown: unknown): thrown is ORPCError<string, unknown> {
  if (thrown instanceof ORPCError) return true;
  return (
    typeof thrown === "object" &&
    thrown !== null &&
    typeof (thrown as { code?: unknown }).code === "string" &&
    typeof (thrown as { status?: unknown }).status === "number"
  );
}

export function toError(thrown: unknown): ServiceError {
  if (isOrpcLike(thrown)) {
    const { code, status: orpcStatus, message, defined, data } = thrown;
    return {
      kind: "orpc",
      code,
      status: orpcStatus,
      message,
      defined,
      data,
      cause: thrown,
    };
  }
  if (isGrpcLike(thrown)) {
    return {
      kind: "grpc",
      code: thrown.code,
      message: thrown.message,
      details: thrown.details,
      cause: thrown,
    };
  }
  if (thrown instanceof Error)
    return { kind: "unknown", message: thrown.message, cause: thrown };
  return {
    kind: "unknown",
    message: typeof thrown === "string" ? thrown : String(thrown),
    cause: thrown,
  };
}

export function toPayload(
  error: ServiceError,
  opts: { code?: number; message?: string } = {},
): GrpcPayload {
  const code =
    opts.code ?? (error.kind === "grpc" ? error.code : status.INTERNAL);
  const message = opts.message ?? error.message;
  const details =
    error.kind === "grpc"
      ? error.details
      : error.kind === "unknown" && error.cause instanceof Error
        ? error.cause.message
        : undefined;
  return { code, message, details, cause: error.cause };
}
