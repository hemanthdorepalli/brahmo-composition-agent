import { BudgetResult } from '@/types/brahmo'

interface Props {
  budgetResult: BudgetResult
}

interface Stat {
  label: string
  value: number
  valueClass: string
  icon: string
}

export default function StatsRow({ budgetResult }: Props) {
  const stats: Stat[] = [
    {
      label: 'Nodes Included',
      value: budgetResult.nodes_included,
      valueClass: 'text-emerald-400',
      icon: '✓',
    },
    {
      label: 'Nodes Omitted',
      value: budgetResult.nodes_omitted,
      valueClass: budgetResult.nodes_omitted > 0 ? 'text-orange-400' : 'text-gray-500',
      icon: '−',
    },
    {
      label: 'Compression Passes',
      value: budgetResult.compression_passes,
      valueClass: budgetResult.compression_passes > 0 ? 'text-amber-400' : 'text-gray-500',
      icon: '⇩',
    },
    {
      label: 'Constraints Protected',
      value: budgetResult.constraints_protected,
      valueClass: 'text-blue-400',
      icon: '⬡',
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-1"
        >
          <div className={`text-3xl font-bold font-mono ${stat.valueClass}`}>
            {stat.value}
          </div>
          <div className="text-gray-400 text-sm">{stat.label}</div>
        </div>
      ))}
    </div>
  )
}
