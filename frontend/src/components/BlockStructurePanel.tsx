'use client'

import { useState } from 'react'
import { BlockInfo, BrahmoNode, User, Patient } from '@/types/brahmo'

interface Props {
  blockBreakdown: Record<string, BlockInfo>
  nodes: BrahmoNode[]
  user: User
  patient: Patient
}

function staticBlockContent(key: string, user: User, patient: Patient): string | null {
  if (key === '1') {
    return `You are assisting ${user.name}, ${user.role ?? 'Clinician'} at Supra Multi-Specialty Hospital. Current patient: ${patient.name}.`
  }
  if (key === '8') {
    return 'CAPTURE: If the user shares new decisions or constraints, note them with CAPTURE: prefix.'
  }
  return null
}

const TYPE_BADGE: Record<string, string> = {
  CONSTRAINT: 'bg-red-500/20 text-red-400 border-red-500/30',
  DECISION: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  ANTI_PATTERN: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  FACT: 'bg-green-500/20 text-green-400 border-green-500/30',
}

const COMPRESSION_BADGE: Record<string, string> = {
  FULL: 'bg-emerald-500/20 text-emerald-400',
  COMPRESSED: 'bg-amber-500/20 text-amber-400',
  CONSTRAINT_ONLY: 'bg-orange-500/20 text-orange-400',
  OMIT: 'bg-red-500/20 text-red-400',
}

export default function BlockStructurePanel({ blockBreakdown, nodes, user, patient }: Props) {
  const [openBlocks, setOpenBlocks] = useState<Set<string>>(new Set())

  const toggle = (key: string) => {
    setOpenBlocks((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-800">
        <h2 className="text-base font-semibold text-gray-200">8-Block Context Structure</h2>
      </div>
      <div className="divide-y divide-gray-800">
        {Array.from({ length: 8 }, (_, i) => String(i + 1)).map((key) => {
          const block = blockBreakdown[key]
          if (!block) return null

          const blockNodes = nodes.filter((n) => String(n.block_assignment) === key)
          const isOpen = openBlocks.has(key)
          const displayNodeCount = block.nodes ?? blockNodes.length

          return (
            <div key={key}>
              <button
                onClick={() => toggle(key)}
                className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-800/40 transition-colors text-left group"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {key}
                  </span>
                  <span className="text-gray-200 font-medium text-sm">{block.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  {block.tokens !== undefined && (
                    <span className="text-xs text-gray-500 font-mono">{block.tokens} tokens</span>
                  )}
                  {displayNodeCount > 0 && (
                    <span className="px-2 py-0.5 bg-gray-800 text-gray-400 rounded-full text-xs">
                      {displayNodeCount} node{displayNodeCount !== 1 ? 's' : ''}
                    </span>
                  )}
                  {displayNodeCount === 0 && block.tokens === undefined && (
                    <span className="text-xs text-gray-600 italic">empty</span>
                  )}
                  <svg
                    className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {isOpen && (
                <div className="px-6 pb-4 bg-gray-950/40">
                  {blockNodes.length === 0 ? (
                    (() => {
                      const staticText = staticBlockContent(key, user, patient)
                      return staticText ? (
                        <p className="text-gray-400 text-sm py-3 pl-4 border-l-2 border-indigo-600/40 leading-relaxed">
                          {staticText}
                        </p>
                      ) : (
                        <p className="text-gray-600 text-sm italic py-2 pl-4">
                          No nodes in this block.
                        </p>
                      )
                    })()
                  ) : (
                    <div className="space-y-2 pl-9">
                      {blockNodes.map((node) => (
                        <div
                          key={node.id}
                          className="flex items-center gap-2 py-1.5 border-l border-gray-700 pl-3"
                        >
                          <span className="text-gray-300 text-sm flex-1 leading-snug">
                            {node.title}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs border flex-shrink-0 ${
                              TYPE_BADGE[node.type] ?? 'bg-gray-700 text-gray-400 border-gray-600'
                            }`}
                          >
                            {node.type}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs flex-shrink-0 ${
                              COMPRESSION_BADGE[node.compression_level] ??
                              'bg-gray-700 text-gray-400'
                            }`}
                          >
                            {node.compression_level}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
