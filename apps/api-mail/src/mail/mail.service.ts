import { Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { BrevoClient } from '@getbrevo/brevo'
import { RpcException } from '@nestjs/microservices'
import type { SendEmailRequest, SendEmailResponse } from '@repo/protos/mail'

async function to<T>(promise: Promise<T>): Promise<[T, null] | [null, Error]> {
  try {
    const r = await promise
    return [r, null]
  } catch (e) {
    return [null, e as Error]
  }
}

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name)
  private brevo: BrevoClient

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('BREVO_KEY')
    if (!apiKey) throw new Error('Brevo API key is not configured')
    this.brevo = new BrevoClient({ apiKey })
    this.logger.log('Brevo email client initialized')
  }

  async sendEmail(request: SendEmailRequest): Promise<SendEmailResponse> {
    const sender = {
      name: this.configService.get<string>('BREVO_SENDER_NAME', 'Quotes App'),
      email: this.configService.get<string>('BREVO_SENDER_EMAIL', 'noreply@quotes.app'),
    }

    const content: Record<string, unknown> = {}
    content.templateId = request.templateId
    content.params = JSON.parse(request.params)
    content.htmlContent = request.htmlContent
    content.textContent = request.textContent

    const payload = {
      sender,
      to: request.to,
      subject: request.subject,
      ...content,
      ...(request.cc && { cc: request.cc }),
      ...(request.bcc && { bcc: request.bcc }),
      ...(request.replyTo && { replyTo: request.replyTo }),
      ...(request.attachments && { attachment: request.attachments }),
    }

    const [result, resultError] = await to(this.brevo.transactionalEmails.sendTransacEmail(payload))
    if (resultError) {
      throw new RpcException({ code: 13, message: 'Error sending email' })
    }

    this.logger.log(`Email sent to ${request.to.map((r) => r.email).join(', ')}`)
    return { success: true, messageId: result?.messageId ?? undefined }
  }
}
