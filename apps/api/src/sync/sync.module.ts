import { Module } from '@nestjs/common';
import { TourApiModule } from '../tour-api/tour-api.module.js';
import { DetailLoadService } from './detail-load.service.js';
import { InitialLoadService } from './initial-load.service.js';
import { PlaceStoreService } from './place-store.service.js';

@Module({
  imports: [TourApiModule],
  providers: [DetailLoadService, InitialLoadService, PlaceStoreService],
  exports: [DetailLoadService, InitialLoadService],
})
export class SyncModule {}
