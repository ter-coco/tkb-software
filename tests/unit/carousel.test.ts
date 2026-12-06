import { nextIndex, prevIndex } from "@/lib/carousel";

test("ถัดไปวนกลับไปสไลด์แรก", () => {
  expect(nextIndex(0, 4)).toBe(1);
  expect(nextIndex(3, 4)).toBe(0);
});
test("ก่อนหน้าวนไปสไลด์สุดท้าย", () => {
  expect(prevIndex(1, 4)).toBe(0);
  expect(prevIndex(0, 4)).toBe(3);
});
test("สไลด์เดียวอยู่ที่เดิม", () => {
  expect(nextIndex(0, 1)).toBe(0);
  expect(prevIndex(0, 1)).toBe(0);
});
