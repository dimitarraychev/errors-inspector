function hashCode(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

export function getCodeHue(code: string) {
  return Math.abs(hashCode(code)) % 360;
}

export function getCodeColor(code: string) {
  return `hsl(${getCodeHue(code)}, 80%, 55%)`;
}

export function getEndpointColor(code: string, endpoint: string) {
  const h = Math.abs(hashCode(endpoint));
  const offset = 15 + (h % 60);            // 15–74° away from the code's hue
  const sign = (h >> 8) & 1 ? 1 : -1;
  const lightness = 40 + ((h >> 4) % 4) * 10; // 40–70%
  const hue = (getCodeHue(code) + sign * offset + 360) % 360;
  return `hsl(${hue}, 75%, ${lightness}%)`;
}