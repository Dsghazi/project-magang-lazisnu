export interface PrayerScheduleEntry {
  id: "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya";
  label: string;
  time: string;
  minutes: number;
}

export interface OfficialPrayerTimeMap {
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export interface JombangPrayerSummary {
  dateLabel: string;
  dateKey: string;
  entries: PrayerScheduleEntry[];
  currentPrayer: PrayerScheduleEntry;
  nextPrayer: PrayerScheduleEntry;
  remainingLabel: string;
}

const JOMBANG_LAT = -7.5459;
const JOMBANG_LNG = 112.2331;
const TIMEZONE_WIB = 7;
const MYQURAN_JOMBANG_CITY_ID = "1607";
const PRAYER_CACHE_PREFIX = "lazisnu_jombang_prayer_v1_";

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524.5
  );
}

function sunPosition(jd: number): { decl: number; eqTime: number } {
  const d = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const l =
    (q + 1.915 * Math.sin(degToRad(g)) + 0.02 * Math.sin(degToRad(2 * g))) %
    360;
  const e = 23.439 - 0.00000036 * d;
  const ra =
    radToDeg(
      Math.atan2(
        Math.cos(degToRad(e)) * Math.sin(degToRad(l)),
        Math.cos(degToRad(l))
      )
    ) / 15;
  const decl = radToDeg(
    Math.asin(Math.sin(degToRad(e)) * Math.sin(degToRad(l)))
  );
  let eqTime = q / 15 - ((ra % 24) + 24) % 24;
  if (eqTime > 12) eqTime -= 24;
  if (eqTime < -12) eqTime += 24;
  return { decl, eqTime };
}

function hourAngle(lat: number, decl: number, altitudeDeg: number): number {
  const cosVal =
    (Math.sin(degToRad(altitudeDeg)) -
      Math.sin(degToRad(lat)) * Math.sin(degToRad(decl))) /
    (Math.cos(degToRad(lat)) * Math.cos(degToRad(decl)));
  const clamped = Math.max(-1, Math.min(1, cosVal));
  return radToDeg(Math.acos(clamped)) / 15;
}

function hoursToCeilMinutes(hours: number, ikhtiyatMin = 2): number {
  const normalized = ((hours % 24) + 24) % 24;
  return Math.ceil(normalized * 60) + ikhtiyatMin;
}

function formatMinutes(totalMin: number): string {
  const safe = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function parseClockMinutes(clock: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(clock.trim());
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

export function getWibDateParts(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  dateKey: string;
} {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  const year = get("year");
  const month = get("month");
  const day = get("day");
  const hour = get("hour") % 24;
  const minute = get("minute");
  const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return { year, month, day, hour, minute, dateKey };
}

function summarizeFromEntries(
  now: Date,
  dateKey: string,
  currentMin: number,
  entries: PrayerScheduleEntry[]
): JombangPrayerSummary {
  let currentPrayer = entries[entries.length - 1];
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    if (currentMin >= entries[i].minutes) {
      currentPrayer = entries[i];
      break;
    }
  }
  const upcoming = entries.find((e) => e.minutes > currentMin);
  const nextPrayer = upcoming || entries[0];
  const diffMin = upcoming
    ? upcoming.minutes - currentMin
    : 1440 - currentMin + entries[0].minutes;
  const diffH = Math.floor(diffMin / 60);
  const diffM = diffMin % 60;
  const remainingLabel =
    diffH > 0 ? `${diffH} jam ${diffM} mnt lagi` : `${diffM} menit lagi`;

  const dateLabel = now.toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    dateLabel,
    dateKey,
    entries,
    currentPrayer,
    nextPrayer,
    remainingLabel,
  };
}

export function computeJombangPrayerSummary(
  now: Date = new Date(),
  overrideTimes?: OfficialPrayerTimeMap | null
): JombangPrayerSummary {
  const { year, month, day, hour, minute, dateKey } = getWibDateParts(now);
  const currentMin = hour * 60 + minute;

  if (overrideTimes) {
    const sMin = parseClockMinutes(overrideTimes.subuh);
    const dMin = parseClockMinutes(overrideTimes.dzuhur);
    const aMin = parseClockMinutes(overrideTimes.ashar);
    const mMin = parseClockMinutes(overrideTimes.maghrib);
    const iMin = parseClockMinutes(overrideTimes.isya);
    if (
      sMin !== null &&
      dMin !== null &&
      aMin !== null &&
      mMin !== null &&
      iMin !== null
    ) {
      return summarizeFromEntries(now, dateKey, currentMin, [
        { id: "subuh", label: "Subuh", time: formatMinutes(sMin), minutes: sMin },
        { id: "dzuhur", label: "Dzuhur", time: formatMinutes(dMin), minutes: dMin },
        { id: "ashar", label: "Ashar", time: formatMinutes(aMin), minutes: aMin },
        { id: "maghrib", label: "Maghrib", time: formatMinutes(mMin), minutes: mMin },
        { id: "isya", label: "Isya", time: formatMinutes(iMin), minutes: iMin },
      ]);
    }
  }

  const baseJd = julianDate(year, month, day);
  const sunSubuh = sunPosition(baseJd - 3.25 / 24);
  const sunDzuhur = sunPosition(baseJd + 4.5 / 24);
  const sunAshar = sunPosition(baseJd + 8 / 24);
  const sunMaghrib = sunPosition(baseJd + 10.75 / 24);
  const sunIsya = sunPosition(baseJd + 12 / 24);

  const subuhHours =
    12 +
    TIMEZONE_WIB -
    JOMBANG_LNG / 15 -
    sunSubuh.eqTime -
    hourAngle(JOMBANG_LAT, sunSubuh.decl, -20);
  const dzuhurHours = 12 + TIMEZONE_WIB - JOMBANG_LNG / 15 - sunDzuhur.eqTime;
  const asrShadowAngle = radToDeg(
    Math.atan(
      1 / (1 + Math.tan(degToRad(Math.abs(JOMBANG_LAT - sunAshar.decl))))
    )
  );
  const asharHours =
    12 +
    TIMEZONE_WIB -
    JOMBANG_LNG / 15 -
    sunAshar.eqTime +
    hourAngle(JOMBANG_LAT, sunAshar.decl, asrShadowAngle);
  const maghribHours =
    12 +
    TIMEZONE_WIB -
    JOMBANG_LNG / 15 -
    sunMaghrib.eqTime +
    hourAngle(JOMBANG_LAT, sunMaghrib.decl, -1.0);
  const isyaHours =
    12 +
    TIMEZONE_WIB -
    JOMBANG_LNG / 15 -
    sunIsya.eqTime +
    hourAngle(JOMBANG_LAT, sunIsya.decl, -18);

  const subuhMin = hoursToCeilMinutes(subuhHours, 2);
  const dzuhurMin = hoursToCeilMinutes(dzuhurHours, 3);
  const asharMin = hoursToCeilMinutes(asharHours, 2);
  const maghribMin = hoursToCeilMinutes(maghribHours, 2);
  const isyaMin = hoursToCeilMinutes(isyaHours, 2);

  const entries: PrayerScheduleEntry[] = [
    { id: "subuh", label: "Subuh", time: formatMinutes(subuhMin), minutes: subuhMin },
    { id: "dzuhur", label: "Dzuhur", time: formatMinutes(dzuhurMin), minutes: dzuhurMin },
    { id: "ashar", label: "Ashar", time: formatMinutes(asharMin), minutes: asharMin },
    { id: "maghrib", label: "Maghrib", time: formatMinutes(maghribMin), minutes: maghribMin },
    { id: "isya", label: "Isya", time: formatMinutes(isyaMin), minutes: isyaMin },
  ];

  return summarizeFromEntries(now, dateKey, currentMin, entries);
}

function isValidPrayerTimeMap(val: unknown): val is OfficialPrayerTimeMap {
  if (!val || typeof val !== "object") return false;
  const obj = val as Record<string, unknown>;
  return (
    typeof obj.subuh === "string" &&
    parseClockMinutes(obj.subuh) !== null &&
    typeof obj.dzuhur === "string" &&
    parseClockMinutes(obj.dzuhur) !== null &&
    typeof obj.ashar === "string" &&
    parseClockMinutes(obj.ashar) !== null &&
    typeof obj.maghrib === "string" &&
    parseClockMinutes(obj.maghrib) !== null &&
    typeof obj.isya === "string" &&
    parseClockMinutes(obj.isya) !== null
  );
}

export function readCachedJombangPrayerTimes(
  dateKey: string
): OfficialPrayerTimeMap | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${PRAYER_CACHE_PREFIX}${dateKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isValidPrayerTimeMap(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function fetchOfficialJombangPrayerTimes(
  now: Date = new Date()
): Promise<{ dateKey: string; times: OfficialPrayerTimeMap } | null> {
  const { year, month, day, dateKey } = getWibDateParts(now);
  const cached = readCachedJombangPrayerTimes(dateKey);
  if (cached) return { dateKey, times: cached };

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");

  try {
    const res = await fetch(
      `https://api.myquran.com/v2/sholat/jadwal/${MYQURAN_JOMBANG_CITY_ID}/${year}/${mm}/${dd}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      status?: boolean;
      data?: { jadwal?: Partial<OfficialPrayerTimeMap> };
    };
    const j = json?.data?.jadwal;
    if (!j || !isValidPrayerTimeMap(j)) return null;

    const times: OfficialPrayerTimeMap = {
      subuh: j.subuh,
      dzuhur: j.dzuhur,
      ashar: j.ashar,
      maghrib: j.maghrib,
      isya: j.isya,
    };

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          `${PRAYER_CACHE_PREFIX}${dateKey}`,
          JSON.stringify(times)
        );
      } catch {}
    }

    return { dateKey, times };
  } catch {
    return null;
  }
}
