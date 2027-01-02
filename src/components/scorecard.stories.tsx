import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { Scorecard } from './scorecard'

const meta = {
  title: 'Status/Scorecard',
  component: Scorecard,
  args: {
    label: 'Ready for the unattended lane',
    rows: [
      {
        id: 'autonomy',
        label: 'Autonomy ratio',
        description: 'Merged changes that no person touched',
        value: '78%',
        target: '≥ 75%',
        result: 'met',
      },
      {
        id: 'gate',
        label: 'First-pass gate approval',
        value: '88%',
        target: '≥ 90%',
        result: 'close',
      },
      { id: 'tests', label: 'Unit test time', value: '4m 10s', target: '< 2m', result: 'missed' },
      { id: 'rework', label: 'Escaped rework, 30 days', target: '< 5%', result: 'unknown' },
    ],
  },
} satisfies Meta<typeof Scorecard>
export default meta

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table')).toHaveAccessibleName(
      'Ready for the unattended lane 1 of 4 met',
    )
    await expect(canvas.getByRole('row', { name: /Escaped rework/ })).toHaveTextContent('No data')
  },
}

export const Translated: StoryObj<typeof meta> = {
  args: {
    label: 'Prêt',
    labels: {
      metric: 'Mesure',
      current: 'Actuel',
      target: 'Cible',
      result: 'Résultat',
      met: 'Atteint',
      summary: (met, total) => `${met} sur ${total}`,
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table')).toHaveAccessibleName('Prêt 1 sur 4')
    await expect(canvas.getByRole('row', { name: /Autonomy ratio/ })).toHaveTextContent('Atteint')
  },
}
