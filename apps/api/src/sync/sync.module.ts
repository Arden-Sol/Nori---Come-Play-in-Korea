import { Module } from '@nestjs/common';
import { TourApiModule } from '../tour-api/tour-api.module.js';
import { TranslationModule } from '../translation/translation.module.js';
import { DetailLoadService } from './detail-load.service.js';
import { GlossaryLoadService } from './glossary-load.service.js';
import { InitialLoadService } from './initial-load.service.js';
import { PlaceStoreService } from './place-store.service.js';
import { TranslationLoadService } from './translation-load.service.js';

@Module({
  imports: [TourApiModule, TranslationModule],
  providers: [
    DetailLoadService,
    GlossaryLoadService,
    InitialLoadService,
    PlaceStoreService,
    TranslationLoadService,
  ],
  exports: [
    DetailLoadService,
    GlossaryLoadService,
    InitialLoadService,
    TranslationLoadService,
  ],
})
export class SyncModule {}
