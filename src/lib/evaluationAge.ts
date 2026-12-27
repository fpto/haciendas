const relative = new Intl.RelativeTimeFormat("es", { numeric: "always" });

export function evaluationAge(observed: Date | undefined, now: number) {
  if (!observed) return "Sin evaluaciones";
  const minutes = Math.floor((now - observed.getTime()) / 60000);
  if (minutes < 1) return "hace un momento";
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), "hour");
  return relative.format(-Math.floor(minutes / 1440), "day");
}
