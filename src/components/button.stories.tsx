import type { Meta, StoryObj } from '@storybook/react-vite'
import type { SubmitEvent } from 'react'
import { expect, fn, userEvent } from 'storybook/test'

import { Button } from './button'

const Dot = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <circle cx="7" cy="7" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

const meta = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'View details', onClick: fn() },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>

export const Ghost: Story = {
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole('button', { name: 'View details' })
    await expect(getComputedStyle(button).borderRadius).toBe('6px')
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const Primary: Story = {
  args: { variant: 'primary', children: 'Create project' },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole('button')).backgroundColor).toBe(
      'rgb(94, 106, 210)',
    )
  },
}

export const Variants: Story = {
  render: () => (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">Create project</Button>
        <Button>View details</Button>
        <Button variant="subtle">Assign</Button>
        <Button disabled>Archive</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="pill" icon={<Dot />} pressed>
          In progress
        </Button>
        <Button variant="pill" icon={<Dot />} pressed={false}>
          Backlog
        </Button>
        <Button variant="toolbar">Group by</Button>
        <Button variant="toolbar" pressed>
          Sort
        </Button>
      </div>
    </div>
  ),
}

const onSubmit = fn((event: SubmitEvent<HTMLFormElement>) => event.preventDefault())

export const Busy: Story = {
  args: { variant: 'primary', type: 'submit', busy: true, children: 'Save' },
  render: (args) => (
    <form onSubmit={onSubmit}>
      <Button {...args} />
    </form>
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save' })
    button.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(onSubmit).not.toHaveBeenCalled()
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute('aria-busy', 'true')
  },
}

export const Large: Story = {
  args: { variant: 'primary', size: 'large', children: 'Next question' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button').getBoundingClientRect().height).toBe(48)
  },
}

export const Link: Story = {
  args: { href: '#details' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link')).toHaveAttribute('href', '#details')
  },
}

export const DisabledLink: Story = {
  args: { href: '#details', disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link')).toBeNull()
    await expect(canvas.getByRole('button')).toBeDisabled()
  },
}

export const AsChild: Story = {
  args: { asChild: true, icon: <Dot />, children: <a href="#router">Router link</a> },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Router link' })
    await expect(link).toHaveClass('rounded-sm')
    await expect(link.querySelector('svg')).not.toBeNull()
  },
}

/** `disabled` and `busy` also hold for a child that has neither attribute itself. */
export const BlockedAsChild: Story = {
  render: ({ onClick }) => (
    <div className="flex gap-3">
      <Button asChild disabled>
        <a href="#blocked">Disabled link</a>
      </Button>
      <Button asChild busy>
        <button type="button" onClick={onClick}>
          Busy child
        </button>
      </Button>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole('link', { name: 'Disabled link' })
    await expect(link).toHaveAttribute('aria-disabled', 'true')
    link.focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(link)
    await expect(location.hash).not.toBe('#blocked')

    const busy = canvas.getByRole('button', { name: 'Busy child' })
    await expect(busy).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(busy)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** A button that disables itself when it is pressed keeps the keyboard focus. */
export const FocusableWhenDisabled: Story = {
  args: { disabled: true, focusableWhenDisabled: true, children: 'Clear' },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole('button', { name: 'Clear' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}
