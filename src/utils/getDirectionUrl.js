export const getDirectionUrl = spot => {
  if (
    !spot ||
    spot.lat == null ||
    spot.lng == null ||
    String(spot.lat).trim() === '' ||
    String(spot.lng).trim() === ''
  ) {
    return null
  }

  const lat = Number(spot.lat)
  const lng = Number(spot.lng)

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return null
  }

  const name =
    [spot.name, spot.branch]
      .filter(Boolean)
      .join(' ') || '목적지'

  return `https://map.kakao.com/link/to/${encodeURIComponent(name)},${lat},${lng}`
}