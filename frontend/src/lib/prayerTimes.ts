export interface PrayerScheduleEntry {
  id: "subuh" | "dzuhur" | "ashar" | "maghrib" | "isya";
  label: string;
  time: string;
  minutes: number;
}

export interface JombangPrayerSummary {
  dateLabel: string;
  entries: PrayerScheduleEntry[];
  nextPrayer: PrayerScheduleEntry;
  remainingLabel: string;
}

const JOMBANG_LAT = -7.5459;
const JOMBANG_LNG = 112.2331;
const TIMEZONE_WIB = 7;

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

function hoursToMinutes(hours: number, ikhtiyatMin = 2): number {
  const normalized = ((hours % 24) + 24) % 24;
  return Math.round(normalized * 60) + ikhtiyatMin;
}

function formatMinutes(totalMin: number): string {
  const safe = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function computeJombangPrayerSummary(now: Date = new Date()): JombangPrayerSummary {
  const jd = julianDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const { decl, eqTime } = sunPosition(jd);
  const dhuhrHours = 12 + TIMEZONE_WIB - JOMBANG_LNG / 15 - eqTime;

  const fajrDelta = hourAngle(JOMBANG_LAT, decl, -20);
  const sunsetDelta = hourAngle(JOMBANG_LAT, decl, -0.833);
  const ishaDelta = hourAngle(JOMBANG_LAT, decl, -18);

  const asrShadowAngle = radToDeg(
    Math.atan(1 / (1 + Math.tan(degToRad(Math.abs(JOMBANG_LAT - decl)))))
  );
  const asrDelta = hourAngle(JOMBANG_LAT, decl, asrShadowAngle);

  const subuhMin = hoursToMinutes(dhuhrHours - fajrDelta, 2);
  const dzuhurMin = hoursToMinutes(dhuhrHours, 2);
  const asharMin = hoursToMinutes(dhuhrHours + asrDelta, 2);
  const maghribMin = hoursToMinutes(dhuhrHours + sunsetDelta, 2);
  const isyaMin = hoursToMinutes(dhuhrHours + ishaDelta, 2);

  const entries: PrayerScheduleEntry[] = [
    { id: "subuh", label: "Subuh", time: formatMinutes(subuhMin), minutes: subuhMin },
    { id: "dzuhur", label: "Dzuhur", time: formatMinutes(dzuhurMin), minutes: dzuhurMin },
    { id: "ashar", label: "Ashar", time: formatMinutes(asharMin), minutes: asharMin },
    { id: "maghrib", label: "Maghrib", time: formatMinutes(maghribMin), minutes: maghribMin },
    { id: "isya", label: "Isya", time: formatMinutes(isyaMin), minutes: isyaMin },
  ];

  const currentMin = now.getHours() * 60 + now.getMinutes();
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
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    dateLabel,
    entries,
    nextPrayer,
    remainingLabel,
  };
}
