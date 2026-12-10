const imageFiles = import.meta.glob(
  '../assets/food/*.png',
  {
    eager: true,
    import: 'default',
    query: '?url'
  }
)

const normalize = value =>
  String(value ?? '')
    .trim()
    .normalize('NFC')

const snackImages = new Map(
  Object.entries(imageFiles).map(([path, url]) => {
    const fileName = path
      .split('/')
      .pop()
      .replace(/\.[^.]+$/, '')

    return [normalize(fileName), url]
  })
)

export const getSnackImage = (
  spot,
  selectedCategory = '전체'
) => {
  if (!spot) return null

  const categories = [
    spot.category,
    ...(Array.isArray(spot.categories)
      ? spot.categories
      : [])
  ]
    .map(normalize)
    .filter(Boolean)

  const selected = normalize(selectedCategory)

  const candidates = [
    ...(categories.includes(selected)
      ? [selected]
      : []),
    ...categories
  ]

  for (const category of new Set(candidates)) {
    const image = snackImages.get(category)

    if (image) {
      return image
    }
  }

  return null
}