import {
  ForbiddenException,
  Injectable,
  Logger,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BrevoClient } from '@getbrevo/brevo';
import { SendEmailOptions } from './interfaces/send-email.interface';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private brevo: BrevoClient;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('BREVO_KEY');

    if (!apiKey) {
      throw new ForbiddenException('Brevo API key is not configured');
    }

    this.brevo = new BrevoClient({ apiKey });
    this.logger.log('Brevo email client initialized');
  }

  async sendEmail(options: SendEmailOptions): Promise<{ messageId: string }> {
    try {
      const payload: Record<string, unknown> = {
        sender: {
          name: this.configService.get<string>(
            'BREVO_SENDER_NAME',
            'Quotes App',
          ),
          email: this.configService.get<string>(
            'BREVO_SENDER_EMAIL',
            'noreply@quotes.app',
          ),
        },
        to: options.to,
        subject: options.subject,
      };

      if (options.templateId) {
        payload.templateId = options.templateId;
        if (options.params) {
          payload.params = options.params;
        }
      } else if (options.htmlContent) {
        payload.htmlContent = options.htmlContent;
      } else if (options.textContent) {
        payload.textContent = options.textContent;
      }

      if (options.cc) payload.cc = options.cc;
      if (options.bcc) payload.bcc = options.bcc;
      if (options.replyTo) payload.replyTo = options.replyTo;
      if (options.attachments) payload.attachment = options.attachments;

      const result =
        await this.brevo.transactionalEmails.sendTransacEmail(payload);

      this.logger.log(
        `Email sent successfully to ${options.to.map((r) => r.email).join(', ')}`,
      );

      return { messageId: result?.messageId ?? '' };
    } catch (error) {
      throw new ServiceUnavailableException(
        error,
        'Email service is not available',
      );
    }
  }

  /**
   * Send an email using a Brevo template.
   */
  async sendTemplateEmail(
    templateId: number,
    to: { name?: string; email: string }[],
    params?: Record<string, unknown>,
  ): Promise<{ messageId: string }> {
    return this.sendEmail({
      to,
      subject: '', // Subject comes from the template
      templateId,
      params,
    });
  }
}
