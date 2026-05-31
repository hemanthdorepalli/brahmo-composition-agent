import { TokenSummary, BudgetResult } from '@/types/brahmo'

interface Props {
  tokenSummary: TokenSummary
  budgetResult: BudgetResult
}

export default function TokenBudgetBar({ tokenSummary, budgetResult }: Props) {
  const { system_prompt_tokens, context_tokens, user_reserve_tokens, token_budget } = budgetResult
  const over = tokenSummary.over_budget
  const total = tokenSummary.total

  const systemPct = Math.min((system_prompt_tokens / token_budget) * 100, 100)
  const contextPct = Math.min((context_tokens / token_budget) * 100, 100)
  const reservePct = Math.min((user_reserve_tokens / token_budget) * 100, 100)

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-base font-semibold text-gray-200">Token Budget</h2>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-mono font-medium ${over ? 'text-red-400' : 'text-green-400'}`}>
            {total.toLocaleString()} / {token_budget.toLocaleString()}
          </span>
          {over && (
            <span className="px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-xs font-medium">
              OVER BUDGET
            </span>
          )}
          {!over && (
            <span className="text-xs text-gray-500">
              ({tokenSummary.remaining.toLocaleString()} remaining)
            </span>
          )}
        </div>
      </div>

      {/* Visual bar */}
      <div className="h-7 rounded-lg overflow-hidden flex bg-gray-800 mb-5">
        {systemPct > 0 && (
          <div
            className={`h-full transition-all duration-500 ${over ? 'bg-red-700' : 'bg-blue-600'}`}
            style={{ width: `${systemPct}%` }}
            title={`System Prompt: ${system_prompt_tokens.toLocaleString()} tokens`}
          />
        )}
        {contextPct > 0 && (
          <div
            className={`h-full transition-all duration-500 ${over ? 'bg-red-500' : 'bg-emerald-600'}`}
            style={{ width: `${contextPct}%` }}
            title={`Context: ${context_tokens.toLocaleString()} tokens`}
          />
        )}
        {reservePct > 0 && (
          <div
            className={`h-full transition-all duration-500 ${over ? 'bg-red-400' : 'bg-amber-500'}`}
            style={{ width: `${reservePct}%` }}
            title={`User Reserve: ${user_reserve_tokens.toLocaleString()} tokens`}
          />
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-5 text-sm">
        <LegendItem
          color={over ? 'bg-red-700' : 'bg-blue-600'}
          label="System Prompt"
          value={system_prompt_tokens}
        />
        <LegendItem
          color={over ? 'bg-red-500' : 'bg-emerald-600'}
          label="Context"
          value={context_tokens}
        />
        <LegendItem
          color={over ? 'bg-red-400' : 'bg-amber-500'}
          label="User Reserve"
          value={user_reserve_tokens}
        />
      </div>
    </div>
  )
}

function LegendItem({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-3 h-3 rounded-sm flex-shrink-0 ${color}`} />
      <span className="text-gray-400">{label}:</span>
      <span className="text-gray-200 font-mono font-medium">{value.toLocaleString()}</span>
    </div>
  )
}
