import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'

import { Button } from './button'
import { Checkbox } from './checkbox'
import { Combobox } from './combobox'
import { Select } from './select'
import { Switch } from './switch'

/** React resets a form after its action. The controls must then show, and send, the saved values. */
const meta = { title: 'Forms/Reset after an action' } satisfies Meta
export default meta

const grades = ['1', '2', '3'].map((value) => ({ value, label: `Grade ${value}` }))
const onSave = fn()
const onChange = fn()

const text = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

async function choose(field: HTMLElement, name: string) {
  await userEvent.click(field)
  await userEvent.click(await screen.findByRole('option', { name }))
  await waitFor(() => expect(screen.queryByRole('option')).toBeNull())
}

export const SavedValues: StoryObj = {
  render: function Render() {
    const [saved, setSaved] = useState({ grade: '1', skill: '1', once: true, sound: false })
    return (
      <form
        className="grid max-w-xs gap-4"
        action={(form) => {
          const next = {
            grade: text(form, 'grade'),
            skill: text(form, 'skill'),
            once: form.has('once'),
            sound: form.has('sound'),
          }
          onSave(next)
          setSaved(next)
        }}
      >
        <Select
          label="Grade"
          name="grade"
          options={grades}
          defaultValue={saved.grade}
          onValueChange={onChange}
        />
        <Combobox label="Skill" name="skill" options={grades} defaultValue={saved.skill} />
        <Checkbox
          label="One click"
          name="once"
          defaultChecked={saved.once}
          onCheckedChange={onChange}
        />
        <Switch
          label="Sound"
          name="sound"
          defaultChecked={saved.sound}
          onCheckedChange={onChange}
        />
        <Button type="submit">Save</Button>
        <Button type="reset">Undo</Button>
      </form>
    )
  },
  play: async ({ canvas }) => {
    const grade = () => canvas.getByRole('combobox', { name: 'Grade' })
    const skill = () => canvas.getByRole('combobox', { name: 'Skill' })
    const once = () => canvas.getByRole('checkbox', { name: 'One click' })
    const sound = () => canvas.getByRole('switch', { name: 'Sound' })
    await choose(grade(), 'Grade 3')
    await choose(skill(), 'Grade 2')
    await userEvent.click(once())
    await userEvent.click(sound())
    await expect(onChange).toHaveBeenCalledTimes(3)

    const save = async (times: number) => {
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
      await waitFor(() => expect(onSave).toHaveBeenCalledTimes(times))
      await expect(onSave).toHaveBeenLastCalledWith({
        grade: '3',
        skill: '2',
        once: false,
        sound: true,
      })
      // Radix can reset a control later than React.
      await new Promise((resolve) => setTimeout(resolve, 100))
      await expect(grade()).toHaveTextContent('Grade 3')
      await expect(skill()).toHaveTextContent('Grade 2')
      await expect(once()).not.toBeChecked()
      await expect(sound()).toBeChecked()
    }
    await save(1)
    // The second save sends what the first one saved.
    await save(2)

    // A reset by hand goes back to the saved values, and is not a change by the user.
    await choose(grade(), 'Grade 1')
    await userEvent.click(once())
    onChange.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(grade()).toHaveTextContent('Grade 3'))
    await expect(once()).not.toBeChecked()
    await expect(onChange).not.toHaveBeenCalled()
  },
}
