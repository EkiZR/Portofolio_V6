export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const avatarTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
])
export const avatarAccept = [...avatarTypes.keys()].join(",")
export const avatarExtension = type => avatarTypes.get(type)

// Older guestbook uploads use other filenames. Keep those images on the same bucket.
export function publicAvatar(src, base) {
  if (!src || !base) return null
  try {
    const url = new URL(src)
    if (url.origin !== new URL(base).origin || url.username || url.password) return null
    return /^\/storage\/v1\/object\/public\/profile-images\/.+\.(jpe?g|png|webp|gif|avif)$/i.test(url.pathname)
      ? url.href : null
  } catch {
    return null
  }
}
