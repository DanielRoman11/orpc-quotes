export type {
  FindOrCreateRequest,
  FindByIdRequest as UserFindByIdRequest,
  FindAllRequest as UserFindAllRequest,
  UpdateRoleRequest,
  UserResponse,
  UserListResponse,
} from "./generated/user.js";

export type {
  CreateClientRequest,
  UpdateClientRequest,
  FindAllClientsRequest,
  FindByIdRequest as ClientFindByIdRequest,
  DeleteRequest as ClientDeleteRequest,
  SuggestionsRequest as ClientSuggestionsRequest,
  ClientResponse,
  ClientListResponse,
} from "./generated/client.js";

export type {
  CreateProductRequest,
  UpdateProductRequest,
  FindAllProductsRequest,
  FindByIdRequest as ProductFindByIdRequest,
  DeleteRequest as ProductDeleteRequest,
  SuggestionsRequest as ProductSuggestionsRequest,
  ProductResponse,
  ProductListResponse,
} from "./generated/product.js";

export type {
  FindQuoteRequest,
  FindAllQuotesRequest,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  DeleteQuoteRequest as QuoteDeleteRequest,
  UpdateItemPriceRequest,
  GetItemsWithoutPriceRequest,
  CreateAttachmentRequest,
  CreateManualAttachmentRequest,
  CreateQuoteItem,
  CreateAdjustment,
  QuoteItem as QuoteItemResponse,
  AttachmentResponse as AttachmentEntityResponse,
  AdjustmentResponse as AdjustmentEntityResponse,
  AttachmentMetadata,
  QuoteResponse,
  QuoteListResponse,
  UpdateItemPriceResponse,
  GetItemsWithoutPriceResponse,
} from "./generated/quote.js";

export type {
  GoogleUrlRequest,
  GoogleUrlResponse,
  ExchangeCodeRequest,
  SessionRequest,
  LoginRequest,
  AuthUserResponse,
  AuthSessionResponse,
} from "./generated/auth.js";

export type {
  SendEmailRequest,
  SendEmailResponse,
  EmailRecipient,
  EmailAttachment,
} from "./generated/mail.js";

export type {
  Empty,
  PaginationInput,
  PaginationResult,
} from "./generated/common.js";
