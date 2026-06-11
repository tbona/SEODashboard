"use client"

export function ColorLegend() {
  // Momentum change colors (point change vs prior period)
  const momentumItems = [
    { color: "text-emerald-700 font-semibold", label: "+7+ major" },
    { color: "text-emerald-500", label: "+4-7 notable" },
    { color: "text-slate-400", label: "±3 noise" },
    { color: "text-red-400", label: "-4-7 notable" },
    { color: "text-red-600 font-semibold", label: "-7+ major" },
  ]
  
  // Leadership gap colors (Andersen vs closest competitor)
  const leadershipItems = [
    { color: "bg-emerald-200 ring-1 ring-emerald-600", label: "+16+ Dominant" },
    { color: "bg-emerald-100 ring-1 ring-emerald-500", label: "+8-15 Strong" },
    { color: "bg-emerald-50 ring-1 ring-emerald-400", label: "+3-7 Narrow" },
    { color: "bg-slate-50 ring-1 ring-slate-300", label: "±2 Parity" },
    { color: "bg-amber-50 ring-1 ring-amber-400", label: "-3-7 Trails" },
    { color: "bg-red-50 ring-1 ring-red-400", label: "-8+ Behind" },
  ]

  return (
    <div className="flex flex-col gap-2 bg-white rounded-lg ring-1 ring-slate-200 shadow-sm px-4 py-3">
      {/* Card color legend */}
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-xs font-medium text-slate-700 w-36">Card = Andersen Lead Gap</span>
        <div className="flex items-center gap-2">
          {leadershipItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1">
              <div className={`w-4 h-3 rounded ${item.color}`} />
              <span className="text-[10px] text-slate-500">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Period change legend */}
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-xs font-medium text-slate-700 w-36">Text = Period Change</span>
        <div className="flex items-center gap-2">
          {momentumItems.map((item) => (
            <span key={item.label} className={`text-[10px] ${item.color}`}>{item.label}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
