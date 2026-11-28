/**
 * The official Rayanaa brand board — the site's only imagery.
 * Owner uploads (dashboard) always win; otherwise this board is used.
 */
export const BRAND_BOARD =
  'https://api.whacka.app/storage/v1/object/public/app-images/platform/chat/image/bb62f1ff-010c-4bf5-a975-7524f1f706b2/91d02720-0d27-46d1-aba5-b41826e6d9a6.webp'

export function brandImage(url) {
  const value = url && String(url).trim()
  return value || BRAND_BOARD
}
