import { Module } from '@nestjs/common';
import { ItemsResolver } from './items.resolver.js';
import { ItemsService } from './items.service.js';
import { NearbyResolver } from './nearby.resolver.js';
import { NearbyService } from './nearby.service.js';

@Module({
  providers: [ItemsResolver, ItemsService, NearbyResolver, NearbyService],
  exports: [ItemsService],
})
export class PlacesModule {}
