import { Inject } from '@nestjs/common';
import { Args, Int, Query, Resolver } from '@nestjs/graphql';
import { Item, ItemPage } from './item.model.js';
import { ItemsService } from './items.service.js';
import { PageArgs, parsePageArgs } from './page-args.js';

@Resolver(() => Item)
export class ItemsResolver {
  constructor(
    @Inject(ItemsService) private readonly itemsService: ItemsService,
  ) {}

  @Query(() => ItemPage, { description: '진행 중이거나 예정된 축제' })
  festivals(@Args() args: PageArgs): Promise<ItemPage> {
    return this.itemsService.listFestivals(parsePageArgs(args));
  }

  @Query(() => ItemPage, { description: '관광지' })
  attractions(@Args() args: PageArgs): Promise<ItemPage> {
    return this.itemsService.listAttractions(parsePageArgs(args));
  }

  @Query(() => Item, { description: '축제나 관광지 하나' })
  item(@Args('id', { type: () => Int }) id: number): Promise<Item> {
    return this.itemsService.getItem(id);
  }
}
