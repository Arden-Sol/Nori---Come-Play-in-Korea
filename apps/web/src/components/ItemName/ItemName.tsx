type ItemNameProps = { name: string; nameKo: string };

// 영어 이름 뒤에 한글 이름을 괄호로 붙인다.
export function ItemName({ name, nameKo }: ItemNameProps) {
  return (
    <>
      {name} (<span lang="ko">{nameKo}</span>)
    </>
  );
}
