import { Module } from '@nestjs/common';
import { TourApiModule } from '../tour-api/tour-api.module.js';
import { InitialLoadService } from './initial-load.service.js';
import { PlaceStoreService } from './place-store.service.js';

@Module({
  imports: [TourApiModule],
  providers: [InitialLoadService, PlaceStoreService],
  exports: [InitialLoadService],
})
export class SyncModule {}
