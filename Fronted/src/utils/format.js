export function formatTime(time) {
  if (time === null || time === undefined || isNaN(time) || time < 0) {
    return "0:00";
  }
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function getArtistName(artist) {
  if (!artist || typeof artist === "string") {
    return "Unknown Artist";
  }
  return artist.username || artist.name || "Unknown Artist";
}

export function getArtistId(artist) {
  if (!artist) return null;
  if (typeof artist === "string") return artist;
  return artist._id || artist.id || null;
}

export function formatRelativeDate(dateValue) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}
