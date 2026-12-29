/** Makes "Phần" and "phan" equal. "đ" is a letter of its own, not a "d" with an accent. */
export function toSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll("đ", "d")
    .trim();
}
