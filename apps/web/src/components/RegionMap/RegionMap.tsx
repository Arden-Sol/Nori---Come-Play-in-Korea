import * as styles from './RegionMap.css';

// 지역 코드를 붙인 시·도 모양. 출처와 사용 조건은 파일 안에 적혀 있다.
const MAP_FILE = '/korea-regions.svg';

type RegionMapProps = {
  // 지역을 고르지 않았으면 아무것도 칠하지 않는다.
  region: { value: string; label: string } | undefined;
};

// 고른 지역이 한국의 어디인지 보여준다. 지역을 고르는 칸의 바로 뒤에 두면
// 그 칸에 포커스가 있는 동안에만 떠 있다. 보여주기만 하고 누를 수 없다.
export function RegionMap({ region }: RegionMapProps) {
  return (
    <div className={styles.regionMap}>
      {/* 그림을 불러오지 못하면 빈자리만 남고 이름은 그대로 보인다. */}
      <svg viewBox="0 70 1200 1560" aria-hidden="true" className={styles.map}>
        <use href={`${MAP_FILE}#regions`} className={styles.regions} />
        {region && (
          <use
            href={`${MAP_FILE}#region-${region.value}`}
            className={styles.selected}
          />
        )}
        <use href={`${MAP_FILE}#inset`} className={styles.inset} />
        {region && (
          <use
            href={`${MAP_FILE}#pin-${region.value}`}
            className={styles.pin}
          />
        )}
      </svg>
      {region && <p className={styles.name}>{region.label}</p>}
    </div>
  );
}
