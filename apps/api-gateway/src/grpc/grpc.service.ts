import { Inject, Injectable } from '@nestjs/common'
import type { ClientGrpc } from '@nestjs/microservices'
import {
  AuthServiceClient,
  ClientServiceClient,
  MailServiceClient,
  ProductServiceClient,
  QuoteServiceClient,
  UserServiceClient,
} from './types/interfaces'

@Injectable()
export class GrpcService {
  auth: AuthServiceClient
  users: UserServiceClient
  clients: ClientServiceClient
  products: ProductServiceClient
  quotes: QuoteServiceClient
  mail: MailServiceClient

  constructor(
    @Inject('AUTH_PACKAGE') private authClient: ClientGrpc,
    @Inject('USERS_PACKAGE') private usersClient: ClientGrpc,
    @Inject('CLIENTS_PACKAGE') private clientsClient: ClientGrpc,
    @Inject('PRODUCTS_PACKAGE') private productsClient: ClientGrpc,
    @Inject('QUOTES_PACKAGE') private quotesClient: ClientGrpc,
    @Inject('MAIL_PACKAGE') private mailClient: ClientGrpc,
  ) {
    this.auth = this.authClient.getService<AuthServiceClient>('AuthService')
    this.users = this.usersClient.getService<UserServiceClient>('UserService')
    this.clients = this.clientsClient.getService<ClientServiceClient>('ClientService')
    this.products = this.productsClient.getService<ProductServiceClient>('ProductService')
    this.quotes = this.quotesClient.getService<QuoteServiceClient>('QuoteService')
    this.mail = this.mailClient.getService<MailServiceClient>('MailService')
  }
}
