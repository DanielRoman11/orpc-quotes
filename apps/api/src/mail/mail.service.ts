import { ForbiddenException, Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { BrevoClient } from '@getbrevo/brevo'
import { SendEmailOptions } from './interfaces/send-email.interface'
import { to } from '@/utils/common'
import { ORPCError } from '@orpc/server'

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name)
  private brevo: BrevoClient

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('BREVO_KEY')
    if (!apiKey) {
      throw new ForbiddenException('Brevo API key is not configured')
    }
    this.brevo = new BrevoClient({ apiKey })
    this.logger.log('Brevo email client initialized')
  }

  async sendEmail(options: SendEmailOptions): Promise<{ messageId: string }> {
    const sender = {
      name: this.configService.get<string>('BREVO_SENDER_NAME', 'Quotes App'),
      email: this.configService.get<string>('BREVO_SENDER_EMAIL', 'noreply@quotes.app'),
    }

    const content = options.templateId
      ? { templateId: options.templateId, ...(options.params && { params: options.params }) }
      : options.htmlContent
        ? { htmlContent: options.htmlContent }
        : options.textContent
          ? { textContent: options.textContent }
          : {}

    const optional = {
      ...(options.cc && { cc: options.cc }),
      ...(options.bcc && { bcc: options.bcc }),
      ...(options.replyTo && { replyTo: options.replyTo }),
      ...(options.attachments && { attachment: options.attachments }),
    }

    const payload = {
      sender,
      to: options.to,
      subject: options.subject,
      ...content,
      ...optional,
    }

    const [result, resultError] = await to(this.brevo.transactionalEmails.sendTransacEmail(payload))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error sending email',
        cause: resultError,
      })
    }

    this.logger.log(`Email sent to ${options.to.map((r) => r.email).join(', ')}`)

    return { messageId: result?.messageId ?? '' }
  }

  async sendTemplateEmail(
    templateId: number,
    to: { name?: string; email: string }[],
    params?: Record<string, unknown>,
  ): Promise<{ messageId: string }> {
    return this.sendEmail({
      to,
      subject: '',
      templateId,
      params,
    })
  }
}
