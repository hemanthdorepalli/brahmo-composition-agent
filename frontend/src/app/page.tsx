import { User, Patient } from '@/types/brahmo'
import BrahmoApp from '@/components/BrahmoApp'

const API = process.env.API_URL!

function extractArray(data: unknown): unknown[] {
  if (Array.isArray(data)) return data
  if (data !== null && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    for (const key of ['items', 'data', 'users', 'patients', 'results', 'records']) {
      if (Array.isArray(obj[key])) return obj[key] as unknown[]
    }
    const first = Object.values(obj).find(Array.isArray)
    if (first) return first as unknown[]
  }
  return []
}

export default async function Page() {
  let users: User[] = []
  let patients: Patient[] = []
  let initError = ''

  try {
    const [uRaw, pRaw] = await Promise.all([
      fetch(`${API}/users`, { cache: 'no-store' }).then((r) => {
        if (!r.ok) throw new Error(`/users ${r.status}`)
        return r.json()
      }),
      fetch(`${API}/patients`, { cache: 'no-store' }).then((r) => {
        if (!r.ok) throw new Error(`/patients ${r.status}`)
        return r.json()
      }),
    ])
    users = extractArray(uRaw) as User[]
    patients = extractArray(pRaw) as Patient[]

    if (users.length === 0 || patients.length === 0) {
      initError = `Backend connected but returned empty lists (${users.length} users, ${patients.length} patients).`
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    initError = `Could not reach backend: ${msg}. Make sure the FastAPI server is running.`
  }

  return (
    <BrahmoApp
      users={users}
      patients={patients}
      backendOk={initError === ''}
      initError={initError}
    />
  )
}
