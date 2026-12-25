import { links } from './data'

/**
 * Booking a call, through the public service of cal.com: it knows when I am free, keeps two people from taking the same time,
 * and sends both sides the invitation with the video link. No key is needed, so this works wherever the site is hosted.
 */

export type Kind = { slug: string; minutes: number; where: string }
