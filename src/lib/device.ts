/** มือถือ/แท็บเล็ต (รวม iPad ที่บอกตัวเองว่าเป็น Mac) = เปิดลิงก์ LINE ตรง · อื่น ๆ = คอมพิวเตอร์ */
export function isMobileDevice(ua: string, maxTouchPoints: number): boolean {
  if (/Android|iPhone|iPad|iPod|Mobile|Line\//i.test(ua)) return true;
  return /Macintosh/.test(ua) && maxTouchPoints > 1;
}

