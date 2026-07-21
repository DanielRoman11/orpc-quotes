import { Injectable, Scope } from '@nestjs/common'
import { RequestContext } from './context'

@Injectable({ scope: Scope.REQUEST })
export abstract class BaseRepository {
  constructor(protected readonly ctx: RequestContext) {}

  protected get companyId() {
    return this.ctx.companyId
  }

  protected get userId() {
    return +this.ctx.userId
  }

  protected get user() {
    return this.ctx.user
  }
}
