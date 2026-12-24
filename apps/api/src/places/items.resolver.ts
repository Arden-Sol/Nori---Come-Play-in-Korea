import { Inject } from '@nestjs/common';
import { Args, Int, Query, Resolver } from '@nestjs/graphql';
import { itemFilters } from './item-labels.js';
import { Item, ItemFilters, ItemPage } from './item.model.js';
import { ItemsService } from './items.service.js';
import {
  AttractionsArgs,
  FestivalsArgs,
  parseAttractionsArgs,
  parseFestivalsArgs,
} from './list-args.js';

@Resolver(() => Item)
export class ItemsResolver {
  constructor(
    @Inject(ItemsService) private readonly itemsService: ItemsService,
  ) {}

  @Query(() => ItemPage, {
    description: '축제. 진행 상태를 넣지 않으면 종료된 축제는 뺀다.',
  })
  festivals(@Args() args: FestivalsArgs): Promise<ItemPage> {
    return this.itemsService.listFestivals(parseFestivalsArgs(args));
  }

  @Query(() => ItemPage, { description: '관광지' })
  attractions(@Args() args: AttractionsArgs): Promise<ItemPage> {
    return this.itemsService.listAttractions(parseAttractionsArgs(args));
  }

  @Query(() => ItemFilters, { description: '목록의 조건에서 고를 항목' })
  itemFilters(): ItemFilters {
    return itemFilters();
  }

  @Query(() => Item, { description: '축제나 관광지 하나' })
  item(@Args('id', { type: () => Int }) id: number): Promise<Item> {
    return this.itemsService.getItem(id);
  }
}
