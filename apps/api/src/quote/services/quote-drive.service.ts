import { Inject, Injectable } from '@nestjs/common'
import { Readable } from 'stream'
import { ORPCError } from '@orpc/server'
import { google, type drive_v3 } from 'googleapis'
import { QUOTE_DRIVE_CONFIG_TOKEN, type QuoteDriveConfig } from '../config/quote-drive.config'
import { to } from '@/utils/common'
import type { AttachmentMetadataEntity as AttachmentMetadataEntityType } from '@repo/contract'

@Injectable()
export class QuoteDriveService {
  private readonly drive: drive_v3.Drive

  constructor(
    @Inject(QUOTE_DRIVE_CONFIG_TOKEN)
    private readonly config: QuoteDriveConfig,
  ) {
    const key = this.config.privateKey.replace(/\\n/g, '\n')
    const jwt = new google.auth.JWT({
      email: this.config.serviceAccountEmail,
      key,
      scopes: ['https://www.googleapis.com/auth/drive.file'],
    })
    this.drive = google.drive({ version: 'v3', auth: jwt })
  }

  async uploadFile(params: { fileStream: Readable; fileName: string; mimeType: string }): Promise<AttachmentMetadataEntityType> {
    const { fileStream, fileName, mimeType } = params
    const resolvedMimeType = mimeType || 'application/octet-stream'

    const [response, error] = await to(
      this.drive.files.create({
        requestBody: {
          name: fileName,
          parents: [this.config.folderId],
          mimeType: resolvedMimeType,
        },
        media: {
          mimeType: resolvedMimeType,
          body: fileStream,
        },
        supportsAllDrives: true,
        fields: 'id,name,webViewLink,mimeType,size,createdTime,modifiedTime',
      }),
    )

    if (error || !response) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Google Drive upload failed',
        cause: error,
      })
    }

    const file = response.data

    if (!file.id || !file.webViewLink) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Drive did not return expected metadata',
      })
    }

    return {
      fileId: file.id,
      url: file.webViewLink,
      name: file.name ?? fileName,
      mimeType: file.mimeType ?? resolvedMimeType,
      size: Number(file.size ?? 0),
      createdAt: file.createdTime ?? new Date().toISOString(),
      updatedAt: file.modifiedTime ?? file.createdTime ?? new Date().toISOString(),
    }
  }

  async deleteFile(fileId: string) {
    try {
      await this.drive.files.delete({ fileId, supportsAllDrives: true })
    } catch (error) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Failed to remove Drive file',
        cause: error as Error,
      })
    }
  }
}
