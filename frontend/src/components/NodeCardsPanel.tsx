'use client'

import { useState } from 'react'
import { BrahmoNode } from '@/types/brahmo'

interface Props {
  nodes: BrahmoNode[]
}

const FILTER_TYPES = ['ALL', 'CONSTRAINT', 'DECISION', 'ANTI_PATTERN', 'FACT'] as const

const TYPE_BADGE: Record<string, string> = {
  CONSTRAINT: 'bg-red-500/20 text-red-400 border border-red-500/30',
  DECISION: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  ANTI_PATTERN: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  FACT: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
}

const COMPRESSION_BADGE: Record<string, string> = {
  FULL: 'bg-emerald-500/20 text-emerald-400',
  COMPRESSED: 'bg-amber-500/20 text-amber-400',
  CONSTRAINT_ONLY: 'bg-orange-500/20 text-orange-400',
  OMIT: 'bg-red-500/20 text-red-400',
}

function fmt(n: number) {
  return Number.isInteger(n) ? n.toString() : n.toFixed(2)
}

export default function NodeCardsPanel({ nodes }: Props) {
  const [filter, setFilter] = useState<string>('ALL')

  const filtered = filter === 'ALL' ? nodes : nodes.filter((n) => n.type === filter)

  const counts = FILTER_TYPES.reduce<Record<string, number>>((acc, type) => {
    acc[type] = type === 'ALL' ? nodes.length : nodes.filter((n) => n.type === type).length
    return acc
  }, {})

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-200">
            Nodes{' '}
            <span className="text-gray-500 font-normal text-sm">({filtered.length})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {FILTER_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filter === type
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                }`}
              >
                {type}
                {counts[type] > 0 && (
                  <span
                    className={`ml-1.5 text-xs ${
                      filter === type ? 'text-indigo-200' : 'text-gray-600'
                    }`}
                  >
                    {counts[type]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((node) => (
          <div
            key={node.id}
            className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-3 hover:border-gray-600 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-gray-100 font-medium text-sm leading-snug">{node.title}</h3>
              <span
                className={`px-2 py-0.5 rounded text-xs flex-shrink-0 ${
                  TYPE_BADGE[node.type] ?? 'bg-gray-700 text-gray-400 border border-gray-600'
                }`}
              >
                {node.type}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span
                className={`px-2 py-0.5 rounded text-xs font-medium ${
                  COMPRESSION_BADGE[node.compression_level] ?? 'bg-gray-700 text-gray-400'
                }`}
              >
                {node.compression_level}
              </span>
              <span className="text-xs text-gray-500">Block {node.block_assignment}</span>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
              <Metric label="Retrieval" value={fmt(node.retrieval_weight)} />
              <Metric label="Injection" value={fmt(node.injection_weight)} />
              <Metric label="Distance" value={String(node.distance_from_entry)} />
              <Metric label="Tokens" value={String(node.tokens_used)} />
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-600">
            No nodes match the selected filter.
          </div>
        )}
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-gray-500">{label}: </span>
      <span className="text-gray-300 font-mono">{value}</span>
    </div>
  )
}
