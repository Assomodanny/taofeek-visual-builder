export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const isHexColor = (value: string): boolean => /^#[0-9a-f]{6}$/i.test(value);