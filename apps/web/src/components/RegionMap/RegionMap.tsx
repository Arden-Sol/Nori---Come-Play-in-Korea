import * as styles from './RegionMap.css';

// 지역 코드를 붙인 시·도 모양. 출처와 사용 조건은 파일 안에 적혀 있다.
const MAP_FILE = '/korea-regions.svg';

type RegionMapProps = { code: string; name: string };

// 고른 지역이 한국의 어디인지 보여준다. 보여주기만 하고 누를 수 없다.
export function RegionMap({ code, name }: RegionMapProps) {
  return (
    <div className={styles.regionMap}>
      {/* 그림을 불러오지 못하면 빈자리만 남고 이름은 그대로 보인다. */}
      <svg viewBox="0 70 1200 1560" aria-hidden="true" className={styles.map}>
        <use href={`${MAP_FILE}#regions`} className={styles.regions} />
        <use href={`${MAP_FILE}#region-${code}`} className={styles.selected} />
        <use href={`${MAP_FILE}#inset`} className={styles.inset} />
        <use href={`${MAP_FILE}#pin-${code}`} className={styles.pin} />
      </svg>
      <p className={styles.name}>{name}</p>
    </div>
  );
}
