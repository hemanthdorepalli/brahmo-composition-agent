import { User, Patient } from '@/types/brahmo'

interface Props {
  users: User[]
  patients: Patient[]
  selectedUser: string
  selectedPatient: string
  tokenBudget: number
  loading: boolean
  onUserChange: (id: string) => void
  onPatientChange: (id: string) => void
  onTokenBudgetChange: (budget: number) => void
  onCompose: () => void
}

export default function ControlsPanel({
  users,
  patients,
  selectedUser,
  selectedPatient,
  tokenBudget,
  loading,
  onUserChange,
  onPatientChange,
  onTokenBudgetChange,
  onCompose,
}: Props) {
  const canCompose = !loading && selectedUser !== '' && selectedPatient !== ''

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <h2 className="text-base font-semibold text-gray-200 mb-4">Configuration</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
            Doctor
          </label>
          <select
            value={selectedUser}
            onChange={(e) => onUserChange(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 text-gray-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-colors"
          >
            <option value="">Select a doctor...</option>
            {users.map((u) => (
              <option key={String(u.id)} value={String(u.id)}>
                {u.name}{u.role ? ` — ${u.role}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
            Patient
          </label>
          <select
            value={selectedPatient}
            onChange={(e) => onPatientChange(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 text-gray-100 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-colors"
          >
            <option value="">Select a patient...</option>
            {patients.map((p) => (
              <option key={String(p.id)} value={String(p.id)}>
                {p.name}{p.age ? ` (${p.age})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
            Token Budget:{' '}
            <span className="text-indigo-400 normal-case">{tokenBudget.toLocaleString()}</span>
          </label>
          <input
            type="range"
            min={1000}
            max={4000}
            step={100}
            value={tokenBudget}
            onChange={(e) => onTokenBudgetChange(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>1,000</span>
            <span>4,000</span>
          </div>
        </div>

        <div>
          <button
            onClick={onCompose}
            disabled={!canCompose}
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Composing...
              </>
            ) : (
              'Compose Context'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
