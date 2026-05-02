import { to } from '@/utils/common'
import { Controller, Logger } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { ORPCError } from '@orpc/server'
import {
  AttachmentSchema,
  AttachmentTypeSchema,
  AuthUser,
  ManualLinkAttachmentInput,
  UploadAttachmentInput,
} from '@repo/contract'
import { Quote } from '../entities/quote.entity'
import { Repository } from 'typeorm'
import { QuoteService } from './quote.service'
import { ALLOWED_ATTACHMENT_MIME_TYPES } from '../utils/constants'
import { Readable } from 'stream'
import { UserService } from '@/user/user.service'
import { QuoteDriveService } from './quote-drive.service'
import { Attachment } from '../entities/attachment.entity'

@Controller()
export class QuoteFilesService {
  private readonly logger = new Logger(QuoteFilesService.name)

  constructor(
    @InjectRepository(Quote)
    private quoteRepo: Repository<Quote>,
    @InjectRepository(Attachment)
    private readonly attachmentRepo: Repository<Attachment>,
    private quoteDriveService: QuoteDriveService,
    private userService: UserService,
  ) {}

  async uploadAttachment(input: UploadAttachmentInput, authUser: AuthUser) {
    if (!authUser) {
      throw new ORPCError('UNAUTHORIZED', { message: 'Unauthorized' })
    }
    const file = input.file
    if (!file) {
      throw new ORPCError('BAD_REQUEST', { message: 'Attachment file is required' })
    }

    const mimeType = file.type
    if (!mimeType || !ALLOWED_ATTACHMENT_MIME_TYPES.has(mimeType)) {
      throw new ORPCError('UNSUPPORTED_MEDIA_TYPE', { message: 'Unsupported file type' })
    }

    const [quote, quoteError] = await to(this.quoteRepo.findOne({ where: { id: input.id } }))
    if (quoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error fetching quote: ${quoteError}`,
      })
    }
    const displayName = input.metadata?.name ?? file.name ?? 'attachment'

    const [arrayBuffer, errorArrayBuffer] = await to(file.arrayBuffer())
    if (errorArrayBuffer) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error converting file to array buffer: ${errorArrayBuffer}`,
      })
    }
    const buffer = Buffer.from(arrayBuffer)
    const fileStream = Readable.from(buffer)

    const [user, userError] = await to(
      this.userService.findOrCreateUser(
        authUser.name,
        authUser.email,
        authUser.picture ?? undefined,
      ),
    )

    if (userError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error fetching user',
        cause: userError,
      })
    }

    const [driveMetadata, driveError] = await to(
      this.quoteDriveService.uploadFile({
        fileStream,
        fileName: displayName,
        mimeType,
      }),
    )

    if (driveError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Error uploading file: ${driveError}`,
      })
    }

    if (driveMetadata.size <= 0) {
      const [, deleteError] = await to(this.quoteDriveService.deleteFile(driveMetadata.fileId))
      if (deleteError) {
        throw new ORPCError('BAD_REQUEST', { message: 'Uploaded file cannot be empty' })
      }
    }

    const attachment = this.attachmentRepo.create({
      name: displayName,
      user,
      type: AttachmentTypeSchema.enum.upload,
      category: input.category,
      link: driveMetadata.url,
      metadata: {
        fileId: driveMetadata.fileId,
        url: driveMetadata.url,
        name: driveMetadata.name,
        mimeType: driveMetadata.mimeType,
        size: driveMetadata.size,
        createdAt: driveMetadata.createdAt,
        updatedAt: driveMetadata.updatedAt,
      },
      quote: { id: quote.id },
    })

    const [saved, saveError] = await to(this.attachmentRepo.save(attachment))

    if (saveError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error saving attachment',
        cause: saveError,
      })
    }

    if (!saved) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Attachment could not be created' })
    }

    this.logger.debug(`'Attachment created'${JSON.stringify(saved, null, 2)}`)
    return saved
  }

  async manualLinkAttachment(input: ManualLinkAttachmentInput) {
    const [quote, quoteError] = await to(this.quoteRepo.findOne({ where: { id: input.id } }))

    if (quoteError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error fetching quote',
        cause: quoteError,
      })
    }

    if (!quote) {
      throw new ORPCError('NOT_FOUND', { message: 'Quote not found' })
    }

    const timestamp = new Date().toISOString()
    const metadataName = input.metadata?.name ?? input.link ?? 'file'

    const attachment = this.attachmentRepo.create({
      type: AttachmentTypeSchema.enum.link,
      category: input.category,
      link: input.link,
      metadata: {
        fileId: null,
        url: null,
        name: metadataName,
        mimeType: input.metadata?.mimeType ?? null,
        size: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      },
      quote: { id: quote.id },
    })

    const [saved, saveError] = await to(this.attachmentRepo.save(attachment))

    if (saveError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error saving manual link attachment',
        cause: saveError,
      })
    }

    if (!saved) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', { message: 'Attachment could not be created' })
    }

    return AttachmentSchema.parse(saved)
  }
}
