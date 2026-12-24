export type Screenshot = {
  src: string
  alt: string
  kind: "wide" | "desktop" | "mobile"
  /** Address shown in the browser frame around a desktop shot. */
  url?: string
  /** Where the weekly job retakes this shot from. Shots without it need a sign-in or are composed by hand. */
  capture?: { url: string; scheme: "light" | "dark" }
  /** Pixel size of the file in public/assets/images/shots. */
  width: number
  height: number
}
