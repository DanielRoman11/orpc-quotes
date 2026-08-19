import { Observable } from 'rxjs'

import type {
  GoogleUrlRequest,
  GoogleUrlResponse,
  ExchangeCodeRequest,
  AuthSessionResponse,
  SessionRequest,
  LoginRequest,
} from '@repo/protos/auth'
import type {
  FindOrCreateRequest,
  FindByIdRequest as UserFindByIdRequest,
  FindAllRequest as UserFindAllRequest,
  UpdateRoleRequest,
  UserResponse,
  UserListResponse,
} from '@repo/protos/user'
import type {
  CreateClientRequest,
  UpdateClientRequest,
  FindAllClientsRequest,
  FindByIdRequest as ClientFindByIdRequest,
  DeleteRequest as ClientDeleteRequest,
  SuggestionsRequest as ClientSuggestionsRequest,
  ClientResponse,
  ClientListResponse,
} from '@repo/protos/client'
import type { Empty } from '@repo/protos/common'
import type {
  CreateProductRequest,
  UpdateProductRequest,
  FindAllProductsRequest,
  FindByIdRequest as ProductFindByIdRequest,
  DeleteRequest as ProductDeleteRequest,
  SuggestionsRequest as ProductSuggestionsRequest,
  ProductResponse,
  ProductListResponse,
} from '@repo/protos/product'
import type {
  FindQuoteRequest,
  FindAllQuotesRequest,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  DeleteQuoteRequest as QuoteDeleteRequest,
  UpdateItemPriceRequest,
  GetItemsWithoutPriceRequest,
  CreateAttachmentRequest,
  CreateManualAttachmentRequest,
  QuoteResponse,
  QuoteListResponse,
  UpdateItemPriceResponse,
  GetItemsWithoutPriceResponse,
  AttachmentResponse as AttachmentEntityResponse,
} from '@repo/protos/quote'
import type { SendEmailRequest, SendEmailResponse } from '@repo/protos/mail'

export interface AuthServiceClient {
  getGoogleAuthorizationUrl(request: GoogleUrlRequest): Observable<GoogleUrlResponse>
  exchangeGoogleCode(request: ExchangeCodeRequest): Observable<AuthSessionResponse>
  getSession(request: SessionRequest): Observable<AuthSessionResponse>
  login(request: LoginRequest): Observable<AuthSessionResponse>
}

export interface UserServiceClient {
  findOrCreate(request: FindOrCreateRequest): Observable<UserResponse>
  findById(request: UserFindByIdRequest): Observable<UserResponse>
  findAll(request: UserFindAllRequest): Observable<UserListResponse>
  updateRole(request: UpdateRoleRequest): Observable<UserResponse>
}

export interface ClientServiceClient {
  create(request: CreateClientRequest): Observable<ClientResponse>
  findAll(request: FindAllClientsRequest): Observable<ClientListResponse>
  findById(request: ClientFindByIdRequest): Observable<ClientResponse>
  update(request: UpdateClientRequest): Observable<ClientResponse>
  delete(request: ClientDeleteRequest): Observable<Empty>
  suggestions(request: ClientSuggestionsRequest): Observable<ClientListResponse>
}

export interface ProductServiceClient {
  create(request: CreateProductRequest): Observable<ProductResponse>
  findAll(request: FindAllProductsRequest): Observable<ProductListResponse>
  findById(request: ProductFindByIdRequest): Observable<ProductResponse>
  update(request: UpdateProductRequest): Observable<ProductResponse>
  delete(request: ProductDeleteRequest): Observable<Empty>
  suggestions(request: ProductSuggestionsRequest): Observable<ProductListResponse>
}

export interface QuoteServiceClient {
  findById(request: FindQuoteRequest): Observable<QuoteResponse>
  findAll(request: FindAllQuotesRequest): Observable<QuoteListResponse>
  create(request: CreateQuoteRequest): Observable<QuoteResponse>
  update(request: UpdateQuoteRequest): Observable<QuoteResponse>
  delete(request: QuoteDeleteRequest): Observable<Empty>
  updateItemPrice(request: UpdateItemPriceRequest): Observable<UpdateItemPriceResponse>
  getItemsWithoutPrice(
    request: GetItemsWithoutPriceRequest,
  ): Observable<GetItemsWithoutPriceResponse>
  createAttachment(request: CreateAttachmentRequest): Observable<AttachmentEntityResponse>
  createManualAttachment(
    request: CreateManualAttachmentRequest,
  ): Observable<AttachmentEntityResponse>
}

export interface MailServiceClient {
  sendEmail(request: SendEmailRequest): Observable<SendEmailResponse>
}
