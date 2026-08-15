import { generateKeyBetween } from "fractional-indexing"

/**
 * a와 b 사이의 정렬 키를 생성한다. 리스트 맨 앞은 (null, first),
 * 맨 뒤는 (last, null), 빈 리스트는 (null, null)로 호출한다.
 */
export function keyBetween(a: string | null, b: string | null): string {
  return generateKeyBetween(a, b)
}
