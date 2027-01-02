import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** tailwind-merge has to know the theme's own names, or it reads `text-caption` as a colour. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['tiny', 'mini', 'label', 'caption', 'small', 'title'],
      font: ['display', 'body', 'mono'],
      'font-weight': ['ui', 'strong'],
      radius: ['micro', 'trigger', 'panel', 'pill'],
      shadow: ['ring', 'raised', 'dialog', 'focus', 'subtle', 'elevated', 'edge', 'glow-warn'],
      container: ['page'],
      ease: ['standard', 'enter', 'exit'],
      animate: [
        'enter',
        'exit',
        'fade-in',
        'fade-out',
        'slide-in',
        'slide-out',
        'slide-in-left',
        'slide-out-left',
        'live',
        'wave',
      ],
    },
  },
})

/** Joins class names; later Tailwind classes win over earlier conflicting ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
