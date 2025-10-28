const UNIT_TO_MS: Record<string, number> = {
  ms: 1,
  s: 1000,
  sec: 1000,
  secs: 1000,
  second: 1000,
  seconds: 1000,
  m: 60_000,
  min: 60_000,
  mins: 60_000,
  minute: 60_000,
  minutes: 60_000,
  h: 3_600_000,
  hr: 3_600_000,
  hrs: 3_600_000,
  hour: 3_600_000,
  hours: 3_600_000,
  d: 86_400_000,
  day: 86_400_000,
  days: 86_400_000
};

export function durationToMs(input: string | number): number {
  if (typeof input === "number" && Number.isFinite(input)) {
    return input;
  }

  if (typeof input !== "string") {
    throw new Error("durationToMs chỉ nhận chuỗi hoặc số");
  }

  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new Error("Chuỗi thời gian không được rỗng");
  }

  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }

  const match = trimmed.match(/^(\d+(?:\.\d+)?)([a-zA-Z]+)$/);
  if (!match) {
    throw new Error(`Không thể phân tích thời lượng: ${input}`);
  }

  const value = Number(match[1]);
  const unitKey = match[2].toLowerCase();
  const unitMs = UNIT_TO_MS[unitKey];

  if (!Number.isFinite(value) || !unitMs) {
    throw new Error(`Đơn vị thời gian không được hỗ trợ: ${input}`);
  }

  return value * unitMs;
}
