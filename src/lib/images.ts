const LOCAL_PREFIXES = ["/equipment/", "/images/", "/samples/"];

export function imageSrc(url: string) {
  try {
    const { pathname } = new URL(url);
    return LOCAL_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ? pathname : url;
  } catch {
    return url;
  }
}
