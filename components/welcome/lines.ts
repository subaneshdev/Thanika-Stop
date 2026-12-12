/**
 * Splits the CMS message into sentences so they can be revealed line by line. A full stop only
 * ends a sentence after a word of 4+ characters, so initials like "எம்.டி.சி. என்." or "N." stay put.
 */
export function lines(text: string) {
  const out: string[] = [];
  let buf = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    buf = buf ? `${buf} ${word}` : word;
    const m = /^(.*?)([.!?।]+)["')\]]*$/.exec(word);
    const stem = m?.[1] ?? "";
    if (m && (m[2] !== "." || (stem.length >= 4 && !stem.includes(".")))) {
      out.push(buf);
      buf = "";
    }
  }
  if (buf) out.push(buf);
  return out;
}
