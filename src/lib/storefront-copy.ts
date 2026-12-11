/** Clean presentation text, including previously saved store copy. */
export function storefrontCopy(value: string): string {
  return value.replace(/(\d)[–—](?=\d)/g, "$1 to ").replace(/\s*[–—]\s*/g, ", ").replace(/^,\s*/, "");
}