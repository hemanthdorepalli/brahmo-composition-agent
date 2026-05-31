interface Props {
  backendOk: boolean
}

export default function Header({ backendOk }: Props) {
  return (
    <header className="bg-gray-900 border-b border-gray-800 px-4 py-5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">BRAHMO Composition Agent</h1>
            <p className="text-gray-400 text-xs mt-0.5">Healthcare AI Context Assembly</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`w-2 h-2 rounded-full flex-shrink-0 ${backendOk ? 'bg-emerald-500' : 'bg-red-500'}`}
          />
          <span className="text-gray-500">
            {backendOk ? 'Backend connected' : 'Backend offline'}
          </span>
        </div>
      </div>
    </header>
  )
}
