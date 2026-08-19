import { Injectable } from '@nestjs/common'
import { lastValueFrom } from 'rxjs'
import { GrpcService } from './grpc/grpc.service'

@Injectable()
export class AppService {
  constructor(private readonly grpc: GrpcService) {}

  getHello(): string {
    return 'Hello World!'
  }

  async getAuthGoogleUrl(redirectUri?: string, state?: string, prompt?: string) {
    return lastValueFrom(this.grpc.auth.getGoogleAuthorizationUrl({ redirectUri, state, prompt }))
  }
}
