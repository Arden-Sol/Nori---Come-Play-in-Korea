import { Inject, Injectable, Logger } from '@nestjs/common';
import { db } from '#prisma/db.js';
import { TourApiService } from '../tour-api/tour-api.service.js';
import { koreanDate } from './korean-date.js';
import { PlaceStoreService, type SaveResult } from './place-store.service.js';

const PAGE_SIZE = 3000;

export type LoadPlacesResult = SaveResult & {
  // TourAPI가 알려 준, 화면에 표시되는 장소의 수
  totalCount: number;
  // 번호가 비어 있어 저장하지 못한 장소의 이름
  namesWithoutId: string[];
};

@Injectable()
export class InitialLoadService {
  private readonly logger = new Logger(InitialLoadService.name);

  constructor(
    @Inject(TourApiService) private readonly tourApi: TourApiService,
    @Inject(PlaceStoreService) private readonly placeStore: PlaceStoreService,
  ) {}

  async loadPlaces(today = koreanDate()): Promise<LoadPlacesResult> {
    const { SyncRun } = db.orm.public;
    const run = await SyncRun.create({
      kind: 'INITIAL',
      status: 'RUNNING',
      syncedDate: await this.baseDate(today),
    });

    try {
      const result = await this.savePlaces(today);
      await SyncRun.where({ id: run.id }).update({
        status: 'SUCCEEDED',
        finishedAt: new Date(),
        savedCount: result.created + result.updated,
      });
      return result;
    } catch (error) {
      await SyncRun.where({ id: run.id }).update({
        status: 'FAILED',
        finishedAt: new Date(),
        errorMessage: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  // 여기서는 표시되는 장소만 받으므로 그 사이에 숨김 처리된 장소를 알 수 없다.
  // 다시 실행해도 매일 갱신이 처음 저장한 날짜부터 확인하게 한다.
  private async baseDate(today: string): Promise<string> {
    const last = await db.orm.public.SyncRun.where({ status: 'SUCCEEDED' })
      .orderBy((run) => run.id.desc())
      .first();
    return last?.syncedDate ?? today;
  }

  private async savePlaces(today: string): Promise<LoadPlacesResult> {
    const total = { created: 0, updated: 0, unchanged: 0, skipped: 0 };
    const add = (saved: SaveResult) => {
      total.created += saved.created;
      total.updated += saved.updated;
      total.unchanged += saved.unchanged;
      total.skipped += saved.skipped;
    };

    // 장소 목록에는 축제 기간이 없으므로 축제를 먼저 저장한다.
    const festivalIds = new Set<number>();
    for (let pageNo = 1; ; pageNo += 1) {
      const { items, totalCount } = await this.tourApi.listFestivals({
        pageNo,
        numOfRows: PAGE_SIZE,
        startDate: today,
      });
      add(await this.placeStore.save(items, today));
      for (const { id } of items) festivalIds.add(id);
      if (pageNo * PAGE_SIZE >= totalCount) break;
    }
    this.logger.log(`축제 ${festivalIds.size}건을 확인했습니다.`);

    const receivedIds = new Set<number>();
    const namesWithoutId: string[] = [];
    for (let pageNo = 1; ; pageNo += 1) {
      const page = await this.tourApi.listPlaces({
        pageNo,
        numOfRows: PAGE_SIZE,
        isHidden: false,
      });
      const { items, totalCount } = page;
      namesWithoutId.push(...page.namesWithoutId);
      for (const { id } of items) receivedIds.add(id);
      // 위에서 저장한 축제는 두 번 세지 않는다.
      add(
        await this.placeStore.save(
          items.filter(({ id }) => !festivalIds.has(id)),
          today,
        ),
      );
      this.logger.log(`장소 ${receivedIds.size} / ${totalCount}`);

      if (pageNo * PAGE_SIZE >= totalCount) {
        // 받는 동안 목록이 바뀌면 빠지는 장소가 생길 수 있다.
        const receivedCount = receivedIds.size + namesWithoutId.length;
        if (receivedCount !== totalCount) {
          throw new Error(
            `장소 ${totalCount}곳 가운데 ${receivedCount}곳만 받았습니다. 다시 실행해 주세요.`,
          );
        }
        return { ...total, totalCount, namesWithoutId };
      }
    }
  }
}
