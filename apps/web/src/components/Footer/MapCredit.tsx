import { noticeLink, subText } from '@/styles/common.css';

// 지도 그림의 사용 조건에 따라 출처, 조건, 고친 사실을 적는다.
export function MapCredit() {
  return (
    <p className={subText}>
      Region map:{' '}
      <a
        href="https://commons.wikimedia.org/wiki/File:Provinces_of_South_Korea.svg"
        className={noticeLink}
      >
        Provinces of South Korea
      </a>{' '}
      by Ksiom, NordNordWest and others (Wikimedia Commons),{' '}
      <a
        href="https://creativecommons.org/licenses/by-sa/3.0/"
        className={noticeLink}
      >
        CC BY-SA 3.0
      </a>
      , modified
    </p>
  );
}
