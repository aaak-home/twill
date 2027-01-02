import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps, MouseEvent, ReactNode } from 'react'

import { cn } from '../lib/cn'
import { Spinner } from './spinner'

export const buttonVariants = cva(
  [
    'inline-flex cursor-pointer items-center justify-center gap-1.5 border border-transparent',
    'font-body text-label font-ui whitespace-nowrap no-underline',
    'focus-ring transition-colors motion-reduce:transition-none',
    'disabled:cursor-not-allowed disabled:border-border-soft disabled:bg-transparent disabled:text-meta',
  ],
  {
    variants: {
      variant: {
        ghost:
          'rounded-sm border-ghost-border bg-card px-4 py-2 text-ghost-fg not-disabled:hover:bg-tint/5',
        danger:
          'rounded-sm border-ghost-border px-4 py-2 text-danger-text not-disabled:hover:border-danger-text',
        subtle:
          'min-h-6 rounded-sm bg-tint/4 px-1.5 text-fg-2 not-disabled:hover:bg-tint/5 not-disabled:hover:text-fg',
        primary:
          'rounded-sm bg-accent px-4 py-2 text-accent-on not-disabled:hover:bg-accent-hover not-disabled:hover:text-accent-hover-on not-disabled:active:bg-accent-active not-disabled:active:text-accent-on',
        pill: 'min-h-6 rounded-pill border-pill-border bg-transparent px-2.5 text-fg-2 not-disabled:hover:text-fg aria-pressed:border-muted aria-pressed:bg-tint/5 aria-pressed:text-fg',
        toolbar:
          'min-h-6 rounded-micro border-border-soft bg-tint/5 px-1.5 text-muted shadow-subtle not-disabled:hover:text-fg aria-pressed:text-fg',
      },
      size: { standard: '', large: 'min-h-12 px-6 text-base' },
      hasIcon: { true: '', false: '' },
    },
    compoundVariants: [{ variant: 'pill', hasIcon: true, className: 'pl-[5px]' }],
    defaultVariants: { variant: 'ghost', size: 'standard', hasIcon: false },
  },
)

export interface ButtonProps
  extends
    ComponentProps<'button'>,
    Pick<ComponentProps<'a'>, 'href' | 'target' | 'rel' | 'download'> {
  /** Visual style. Default "ghost". Use one "primary" per view. */
  variant?: NonNullable<VariantProps<typeof buttonVariants>['variant']>
  /** Use "large" for young children and touch screens. Default "standard". */
  size?: NonNullable<VariantProps<typeof buttonVariants>['size']>
  /**
   * Shows that the action is running and ignores clicks until it ends. The button keeps the focus.
   * A link with `href` ignores it.
   */
  busy?: boolean
  /**
   * With `disabled`, keeps the button in the tab order. For a button that becomes disabled when it is
   * pressed, which would otherwise lose the keyboard focus.
   */
  focusableWhenDisabled?: boolean
  /** Decorative icon before the label, 16px or smaller. */
  icon?: ReactNode
  /** Toggle state for pill and toolbar buttons (sets aria-pressed). */
  pressed?: boolean
  /** Renders a link instead of a button. */
  href?: string
  /** Puts the styles on the child element instead, such as a router's Link. */
  asChild?: boolean
}

/** Stops a click before it reaches any handler, a link or a form. */
const blockClick = (event: MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
}

/** The look of `disabled:` for elements that cannot have that attribute, or must not. */
const disabledClasses = [
  'cursor-not-allowed border-border-soft bg-transparent text-meta',
  'not-disabled:hover:border-border-soft not-disabled:hover:bg-transparent not-disabled:hover:text-meta',
  'not-disabled:active:bg-transparent not-disabled:active:text-meta',
]

/** Starts an action or, with `href`, goes to a page. */
export function Button({
  variant = 'ghost',
  size,
  busy = false,
  focusableWhenDisabled = false,
  icon,
  pressed,
  asChild = false,
  href,
  target,
  rel,
  download,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = buttonVariants({ variant, size, hasIcon: Boolean(icon) })
  const iconSlot = icon ? (
    <span className="inline-flex" aria-hidden="true">
      {icon}
    </span>
  ) : null

  if (asChild) {
    const { disabled = false, ...slotProps } = props
    return (
      <Slot.Root
        {...slotProps}
        {...((busy || disabled) && {
          'aria-busy': busy || undefined,
          'aria-disabled': true,
          onClickCapture: blockClick,
        })}
        aria-pressed={pressed ?? props['aria-pressed']}
        className={cn(classes, disabled && disabledClasses, busy && 'cursor-progress', className)}
      >
        {iconSlot}
        <Slot.Slottable>{children}</Slot.Slottable>
      </Slot.Root>
    )
  }

  // A link cannot be disabled, so a disabled link falls back to a disabled button.
  if (href !== undefined && !props.disabled) {
    const { disabled: _disabled, type: _type, ...anchorProps } = props
    return (
      <a
        {...(anchorProps as ComponentProps<'a'>)}
        href={href}
        target={target}
        rel={rel}
        download={download}
        className={cn(classes, className)}
      >
        {iconSlot}
        {children}
      </a>
    )
  }

  const softDisabled = Boolean(props.disabled) && focusableWhenDisabled
  return (
    <button
      type="button"
      {...props}
      {...((busy || softDisabled) && {
        'aria-busy': busy || undefined,
        'aria-disabled': true,
        disabled: softDisabled ? false : props.disabled,
        // Also stops the form that a submit button would send.
        onClick: (event: MouseEvent) => event.preventDefault(),
      })}
      aria-pressed={pressed ?? props['aria-pressed']}
      className={cn(classes, softDisabled && disabledClasses, busy && 'cursor-progress', className)}
    >
      {busy ? <Spinner /> : iconSlot}
      {children}
    </button>
  )
}
