const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function formatCurrency(price: number): string {
  return currencyFormatter.format(price);
}

export function formatDuration(seconds: number): string {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remaining = wholeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

/** Converts "dd/MM/yyyy HH:mm:ss" from the API to a datetime-local value. */
export function toDateTimeLocal(apiTimestamp: string): string {
  const [date, time] = apiTimestamp.split(" ");
  return `${date.split("/").reverse().join("-")}T${time}`;
}

/** Converts a datetime-local value to the "yyyy-MM-dd HH:mm:ss" the API reads. */
export function toApiTimestamp(dateTimeLocal: string): string {
  const [date, time] = dateTimeLocal.split("T");
  // Browsers leave out the seconds when they are zero.
  return `${date} ${time.length === 5 ? `${time}:00` : time}`;
}

export function formatDate(apiTimestamp: string): string {
  return dateFormatter.format(new Date(toDateTimeLocal(apiTimestamp)));
}

/** Splits "yyyy-MM-dd" into the separate fields the API expects. */
export function splitDate(isoDate: string): {
  day: number;
  month: number;
  year: number;
} {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { day, month, year };
}
