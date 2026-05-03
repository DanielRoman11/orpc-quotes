import type { client } from "@/lib/orpc";
import { parseDate } from "@internationalized/date";
import type { InferClientInputs } from "@orpc/client";
import {
  PersonTypeSchema,
  type Client,
  type CreateClientInput,
  type Quote,
  type QuoteItem,
  type QuoteItemInput,
} from "@repo/contract";

type QuoteClientInput = Pick<Client, "companyName"> &
  Partial<Omit<Client, "companyName">>;
type ClientInputs = InferClientInputs<typeof client>;
type UpdateQuoteInput = ClientInputs["quote"]["update"];

export function formatCurrency(amount: string | number, currency = "COP") {
  const locale =
    currency === "USD" ? "en-US" : currency === "EUR" ? "es-ES" : "es-CO";
  return Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function formatDate(dateString?: string) {
  if (!dateString) return "Fecha no válida";

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Fecha no válida";

  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function toOptionalNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function toOptionalString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

export function toOptionalDateString(value: Date | string | null | undefined) {
  if (!value) return undefined;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function normalizeClient(clientValue: CreateClientInput) {
  return {
    id: clientValue.id,
    companyName: clientValue.companyName.trim(),
    email: clientValue.email ?? undefined,
    contact: clientValue.contact ?? undefined,
    phoneNumber: clientValue.phoneNumber ?? undefined,
    personType: clientValue.personType,
  };
}

export function normalizeItems(
  items: Array<QuoteItem | QuoteItemInput> | undefined,
) {
  if (!items) return undefined;

  return items.map((item) => ({
    quantity: Number(item.quantity),
    price: toOptionalNumber(item.price),
    category: toOptionalString(item.category),
    annotations: toOptionalString(item.annotations),
    product: {
      id: item.product.id,
      description: item.product.description.trim(),
      unit: item.product?.unit.trim(),
    },
  }));
}

export function normalizeQuoteUpdateInput(quote: Quote): UpdateQuoteInput {
  return {
    id: quote.id,
    expireDate: toOptionalDateString(quote.expireDate),
    annotations: toOptionalString(quote.annotations),
    currency: quote.currency,
    status: quote.status,
    approvedBy: quote.approvedBy?.id ?? undefined,
    items: normalizeItems(quote.items),
    client: normalizeClient(quote.client),
    createdAt: toOptionalDateString(quote.createdAt),
  };
}

export function getErrorMessage(error: unknown, fallback = "Unknown error") {
  if (error instanceof Error && error.message) return error.message;

  if (typeof error === "object" && error !== null) {
    const maybeError = error as {
      message?: string | string[];
      data?: { message?: string | string[] };
      cause?: { message?: string | string[] };
    };

    const message =
      maybeError.data?.message ??
      maybeError.cause?.message ??
      maybeError.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string" && message.length > 0) return message;
  }

  return fallback;
}

export const formatDateForLabel = (dateValue?: string | Date | null): string =>
  dateValue
    ? new Date(dateValue).toLocaleDateString(undefined, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
    : "Select Date";

export const formatDateForInput = (dateValue?: string | Date | null) => {
  return dateValue
    ? parseDate(new Date(dateValue).toISOString().split("T")[0] ?? "")
    : undefined;
};
