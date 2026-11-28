export function createTranslator(dictionary: Readonly<Record<string, string>>) {
  return (text: string): string => {
    const key = text.replace(/\s+/g, " ").trim();
    const translated = Object.hasOwn(dictionary, key) ? dictionary[key] : undefined;
    return translated === undefined ? text : (/^\s/.test(text) ? " " : "") + translated + (/\s$/.test(text) ? " " : "");
  };
}
export function interpolate(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
}
