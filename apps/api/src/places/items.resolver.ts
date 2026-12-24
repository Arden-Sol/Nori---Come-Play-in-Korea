import { Inject } from '@nestjs/common';
import { Args, Int, Query, Resolver } from '@nestjs/graphql';
import { Item, ItemPage } from './item.model.js';
import { ItemsService } from './items.service.js';
import { ListArgs, parseListArgs } from './list-args.js';

@Resolver(() => Item)
export class ItemsResolver {
  constructor(
    @Inject(ItemsService) private readonly itemsService: ItemsService,
  ) {}

  @Query(() => ItemPage, { description: '진행 중이거나 예정된 축제' })
  festivals(@Args() args: ListArgs): Promise<ItemPage> {
    return this.itemsService.listFestivals(parseListArgs(args));
  }

  @Query(() => ItemPage, { description: '관광지' })
  attractions(@Args() args: ListArgs): Promise<ItemPage> {
    return this.itemsService.listAttractions(parseListArgs(args));
  }

  @Query(() => Item, { description: '축제나 관광지 하나' })
  item(@Args('id', { type: () => Int }) id: number): Promise<Item> {
    return this.itemsService.getItem(id);
  }
}
