/** สไลด์ถัดไป (วนกลับไปสไลด์แรก) */
export function nextIndex(i: number, n: number): number {
  return n <= 1 ? 0 : (i + 1) % n;
}

/** สไลด์ก่อนหน้า (วนไปสไลด์สุดท้าย) */
export function prevIndex(i: number, n: number): number {
  return n <= 1 ? 0 : (i - 1 + n) % n;
}
