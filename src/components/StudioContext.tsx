import { createContext, useContext } from 'react'
import type { Artist } from '../lib/fixtures'

export const StudioContext = createContext<Artist | null>(null)

/** The artist whose Studio is open (the signed-in artist, or the admin's pick). */
export function useStudioArtist() {
  const artist = useContext(StudioContext)
  if (!artist) throw new Error('useStudioArtist must be used inside the Studio layout')
  return artist
}
