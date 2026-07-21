import { Injectable, Scope } from '@nestjs/common'
import type { AuthUserEntity } from '@repo/contract'

@Injectable({ scope: Scope.REQUEST })
export class RequestContext {
  userId!: string
  companyId!: number
  user!: AuthUserEntity

  populate(user: AuthUserEntity, userId: string, companyId: number) {
    this.user = user
    this.userId = userId
    this.companyId = companyId
  }
}
