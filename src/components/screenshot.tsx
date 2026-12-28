import type { ComponentProps, ReactNode } from 'react'

import { cn } from '../lib/cn'

interface ScreenshotBaseProps extends Omit<ComponentProps<'figure'>, 'children'> {
  caption?: ReactNode
}

export type ScreenshotProps = ScreenshotBaseProps &
  (
    | {
        /** Image address. */
        src: string
        /** Describes the image. */
        alt: string
        children?: never
      }
    | {
        src?: undefined
        alt?: undefined
        /** Live markup to frame instead of an image. */
        children: ReactNode
      }
  )

/** Frames a product image with a hairline border and rounded top corners. */
export function Screenshot({ src, alt, caption, className, children, ...props }: ScreenshotProps) {
  return (
    <figure {...props} className={cn('m-0 font-body', className)}>
      <div className="overflow-hidden rounded-t-lg border border-border shadow-[rgba(0,0,0,0.4)_0_2px_4px]">
        {src === undefined ? children : <img src={src} alt={alt} className="block h-auto w-full" />}
      </div>
      {caption ? <figcaption className="mt-3 text-caption text-muted">{caption}</figcaption> : null}
    </figure>
  )
}
