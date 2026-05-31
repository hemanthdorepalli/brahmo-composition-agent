import { CompressionLogEntry } from '@/types/brahmo'

interface Props {
  log: CompressionLogEntry[]
}

const LEVEL_COLOR: Record<string, string> = {
  FULL: 'text-emerald-400',
  COMPRESSED: 'text-amber-400',
  CONSTRAINT_ONLY: 'text-orange-400',
  OMIT: 'text-red-400',
}

export default function CompressionLog({ log }: Props) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-800">
        <h2 className="text-base font-semibold text-gray-200">
          Compression Log{' '}
          <span className="text-gray-500 font-normal text-sm">({log.length} entries)</span>
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 bg-gray-950/40">
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Pass
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Node
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Compression
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Saved
              </th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total After
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60">
            {log.map((entry, i) => (
              <tr key={i} className="hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-3 text-gray-500 font-mono text-xs">{entry.pass}</td>
                <td className="px-5 py-3 text-gray-200 max-w-[220px]">
                  <span className="block truncate" title={entry.node_title}>
                    {entry.node_title}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className="text-xs text-gray-400">{entry.node_type}</span>
                </td>
                <td className="px-5 py-3">
                  <span className="text-xs font-mono">
                    <span className={LEVEL_COLOR[entry.from_level] ?? 'text-gray-400'}>
                      {entry.from_level}
                    </span>
                    <span className="text-gray-600"> → </span>
                    <span className={LEVEL_COLOR[entry.to_level] ?? 'text-gray-400'}>
                      {entry.to_level}
                    </span>
                  </span>
                </td>
                <td className="px-5 py-3 text-right font-mono text-orange-400 text-xs">
                  -{entry.tokens_saved}
                </td>
                <td className="px-5 py-3 text-right font-mono text-gray-200 text-xs">
                  {entry.total_after.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
