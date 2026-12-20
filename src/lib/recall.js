// Never send the full diary collection to the browser. Skip the entire note on redaction.
export function excerpt({ data, body = '', collection = 'diary' }) {
  const short = collection === 'moments';
  if (data.locked || data.sealedId || data.sample || data.recall === false || data.attachments?.length)
    return '';
  if (/redact|<!--|https?:|www\.|\/(?:diary|moments)\/|@|\d{7}|\]\(/i.test(body)) return '';
  const text = body.replace(/<br\s*\/?\s*>/gi, '\n');
  if (/[<>`]/.test(text)) return '';
  return (
    text
      .split(short && text.trim().length <= 39 ? /\n+/ : /\n+|(?<=[。！？])/u)
      .map((s) => s.trim())
      .find(
        (s) =>
          s.length >= (short ? 4 : 12) &&
          s.length <= 39 &&
          !/^[#>*-]/.test(s) &&
          new Set(s.match(/[\p{L}\p{N}]/gu)).size >= (short ? 3 : 7),
      ) ?? ''
  );
}

export function pick(notes, recent, today, random = Math.random) {
  const available = notes.filter(
    (n) => !recent.slice(0, Math.min(8, notes.length - 1)).includes(n.href),
  );
  const weights = available.map((n) => {
    const age = today - n.day;
    const anniversary =
      new Date(n.day * 86400000).toISOString().slice(5, 10) ===
      new Date(today * 86400000).toISOString().slice(5, 10);
    return anniversary ? 12 : age % 7 === 0 ? 2 : 1;
  });
  let value = random() * weights.reduce((a, b) => a + b, 0);
  return available.find((_, i) => (value -= weights[i]) < 0) ?? available[0];
}
