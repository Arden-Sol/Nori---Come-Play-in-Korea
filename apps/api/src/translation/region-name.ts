// 주소의 첫 단어에 오는 시·도와 영어 이름
export const REGION_NAMES: Readonly<Record<string, string>> = {
  서울특별시: 'Seoul',
  부산광역시: 'Busan',
  대구광역시: 'Daegu',
  인천광역시: 'Incheon',
  대전광역시: 'Daejeon',
  울산광역시: 'Ulsan',
  세종특별자치시: 'Sejong',
  경기도: 'Gyeonggi-do',
  강원특별자치도: 'Gangwon State',
  충청북도: 'Chungcheongbuk-do',
  충청남도: 'Chungcheongnam-do',
  전북특별자치도: 'Jeonbuk State',
  전남광주통합특별시: 'Jeonnam-Gwangju',
  경상북도: 'Gyeongsangbuk-do',
  경상남도: 'Gyeongsangnam-do',
  제주특별자치도: 'Jeju-do',
};

// 시·도를 줄여 쓰거나 적지 않은 주소는 검사하지 않는다.
export function hasRegionName(addressKo: string, address: string): boolean {
  const [first] = addressKo.trim().split(/\s+/);
  if (!Object.hasOwn(REGION_NAMES, first)) return true;
  // Jeju-do를 찾을 때 다른 이름의 일부를 고르지 않게 앞뒤가 끊기는지 본다.
  return new RegExp(`(?<![\\w-])${REGION_NAMES[first]}(?![\\w-])`).test(
    address,
  );
}
