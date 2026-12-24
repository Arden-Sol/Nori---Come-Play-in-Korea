// 처음, 마지막, 지금 페이지와 그 앞뒤 번호만 보여준다.
export function visiblePages(page: number, totalPages: number): number[] {
  const numbers = [1, page - 1, page, page + 1, totalPages];
  return [...new Set(numbers)].filter(
    (number) => number >= 1 && number <= totalPages,
  );
}

export function pageHref(basePath: string, page: number): string {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
}
