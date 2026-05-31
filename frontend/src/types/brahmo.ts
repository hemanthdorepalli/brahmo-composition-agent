export interface User {
  id: string | number
  name: string
  role?: string
  department?: string
}

export interface Patient {
  id: string | number
  name: string
  age?: number
  gender?: string
  conditions?: string[]
}

export interface CompressionLogEntry {
  pass: number
  node_id: string
  node_title: string
  node_type: string
  injection_weight: number
  from_level: string
  to_level: string
  tokens_saved: number
  total_after: number
}

export interface BudgetResult {
  compression_log: CompressionLogEntry[]
  compression_passes: number
  total_tokens: number
  context_tokens: number
  system_prompt_tokens: number
  user_reserve_tokens: number
  token_budget: number
  under_budget: boolean
  nodes_included: number
  nodes_omitted: number
  constraints_protected: number
}

export interface TokenSummary {
  system_prompt_tokens: number
  context_tokens: number
  user_message_tokens: number
  total: number
  budget: number
  remaining: number
  over_budget: boolean
}

export interface BlockInfo {
  label: string
  tokens?: number
  nodes?: number
}

export interface BrahmoNode {
  id: string
  title: string
  type: string
  block_assignment: number
  compression_level: string
  retrieval_weight: number
  injection_weight: number
  distance_from_entry: number
  tokens_used: number
  status: string
}

export interface ComposeResponse {
  user: User
  patient: Patient
  token_summary: TokenSummary
  budget_result: BudgetResult
  context_string: string
  block_breakdown: Record<string, BlockInfo>
  nodes: BrahmoNode[]
}
