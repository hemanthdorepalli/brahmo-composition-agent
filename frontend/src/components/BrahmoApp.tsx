'use client'

import { useState } from 'react'
import { ComposeResponse, User, Patient } from '@/types/brahmo'
import Header from '@/components/Header'
import ControlsPanel from '@/components/ControlsPanel'
import TokenBudgetBar from '@/components/TokenBudgetBar'
import StatsRow from '@/components/StatsRow'
import BlockStructurePanel from '@/components/BlockStructurePanel'
import NodeCardsPanel from '@/components/NodeCardsPanel'
import CompressionLog from '@/components/CompressionLog'
import ContextStringModal from '@/components/ContextStringModal'
import ChatPanel from '@/components/ChatPanel'

interface Props {
  users: User[]
  patients: Patient[]
  backendOk: boolean
  initError: string
}

function parseId(raw: string): string | number {
  const n = Number(raw)
  return isNaN(n) ? raw : n
}

export default function BrahmoApp({ users, patients, backendOk, initError }: Props) {
  const [selectedUser, setSelectedUser] = useState('')
  const [selectedPatient, setSelectedPatient] = useState('')
  const [tokenBudget, setTokenBudget] = useState(4000)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ComposeResponse | null>(null)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)

  const handleCompose = async () => {
    if (!selectedUser || !selectedPatient) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: parseId(selectedUser),
          patient_id: parseId(selectedPatient),
          token_budget: tokenBudget,
        }),
      })
      if (!res.ok) {
        const msg = await res.text().catch(() => '')
        throw new Error(msg || `HTTP ${res.status}`)
      }
      const data: ComposeResponse = await res.json()
      setResult(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to compose context.')
    } finally {
      setLoading(false)
    }
  }

  const doctorName = users.find((u) => String(u.id) === selectedUser)?.name ?? 'Doctor'

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Header backendOk={backendOk} />

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        {initError && <Alert message={initError} />}

        <ControlsPanel
          users={users}
          patients={patients}
          selectedUser={selectedUser}
          selectedPatient={selectedPatient}
          tokenBudget={tokenBudget}
          loading={loading}
          onUserChange={setSelectedUser}
          onPatientChange={setSelectedPatient}
          onTokenBudgetChange={setTokenBudget}
          onCompose={handleCompose}
        />

        {error && <Alert message={error} />}

        {result && (
          <>
            <TokenBudgetBar
              tokenSummary={result.token_summary}
              budgetResult={result.budget_result}
            />

            <StatsRow budgetResult={result.budget_result} />

            <BlockStructurePanel
              blockBreakdown={result.block_breakdown}
              nodes={result.nodes}
              user={result.user}
              patient={result.patient}
            />

            <NodeCardsPanel nodes={result.nodes} />

            {result.budget_result.compression_passes > 0 &&
              result.budget_result.compression_log.length > 0 && (
                <CompressionLog log={result.budget_result.compression_log} />
              )}

            <div className="flex justify-center pb-4">
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium text-sm transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                View Final Context String
              </button>
            </div>
          </>
        )}

        {!result && !loading && !initError && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <p className="text-gray-500 text-sm">
              Select a doctor and patient, then click{' '}
              <span className="text-indigo-400">Compose Context</span> to assemble the AI context.
            </p>
          </div>
        )}
      </main>

      {showModal && result && (
        <ContextStringModal
          contextString={result.context_string}
          onClose={() => setShowModal(false)}
        />
      )}

      <ChatPanel
        userId={selectedUser}
        patientId={selectedPatient}
        tokenBudget={tokenBudget}
        doctorName={doctorName}
        disabled={result === null}
      />
    </div>
  )
}

function Alert({ message }: { message: string }) {
  return (
    <div className="bg-red-950/40 border border-red-800/60 text-red-300 rounded-lg p-4 text-sm flex items-start gap-3">
      <svg
        className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
      {message}
    </div>
  )
}
