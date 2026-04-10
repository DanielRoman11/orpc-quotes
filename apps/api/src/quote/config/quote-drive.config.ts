import { Provider } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

export const QUOTE_DRIVE_CONFIG_TOKEN = 'QUOTE_DRIVE_CONFIG'

export type QuoteDriveConfig = {
  serviceAccountEmail: string
  privateKey: string
  folderId: string
}

export const QuoteDriveConfigProvider: Provider = {
  provide: QUOTE_DRIVE_CONFIG_TOKEN,
  useFactory: (configService: ConfigService): QuoteDriveConfig => ({
    serviceAccountEmail: configService.getOrThrow('GOOGLE_SERVICE_ACCOUNT_EMAIL'),
    privateKey: configService.getOrThrow('GOOGLE_PRIVATE_KEY'),
    folderId: configService.getOrThrow('GOOGLE_DRIVE_FOLDER_ID'),
  }),
  inject: [ConfigService],
}
