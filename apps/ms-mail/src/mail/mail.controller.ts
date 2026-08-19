import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { MailService } from './mail.service'
import type { SendEmailRequest, SendEmailResponse } from '@repo/protos/mail'

@Controller()
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @GrpcMethod('MailService', 'SendEmail')
  sendEmail(data: SendEmailRequest): Promise<SendEmailResponse> {
    return this.mailService.sendEmail(data)
  }
}
