"use client"

import type { SummaryStats } from "@/lib/types"
import { TrendingUp, TrendingDown, Eye, Trophy, ArrowDownCircle } from "lucide-react"

interface SummaryCardsProps {
  stats: SummaryStats
}

export function SummaryCards({ stats }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {/* Andersen Citation % */}
      <div className="bg-white rounded-lg ring-1 ring-slate-200 shadow-sm px-4 py-3">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <Eye className="h-4 w-4" />
          <span className="text-xs font-medium">Andersen Citation %</span>
        </div>
        <div className="text-2xl font-bold text-slate-900">
          {(stats.overallAndersenVisibility * 100).toFixed(1)}%
        </div>
      </div>
      
      {/* Topics Leading */}
      <div className="bg-white rounded-lg ring-1 ring-slate-200 shadow-sm px-4 py-3">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <Trophy className="h-4 w-4 text-emerald-600" />
          <span className="text-xs font-medium">Topics Leading</span>
        </div>
        <div className="text-2xl font-bold text-emerald-700">
          {stats.topicsAndersenLeads}
        </div>
      </div>

      {/* Topics Losing */}
      <div className="bg-white rounded-lg ring-1 ring-slate-200 shadow-sm px-4 py-3">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <ArrowDownCircle className="h-4 w-4 text-red-500" />
          <span className="text-xs font-medium">Topics Losing</span>
        </div>
        <div className="text-2xl font-bold text-red-600">
          {stats.topicsAndersenLosing}
        </div>
      </div>
      
      {/* Biggest Gain */}
      <div className="bg-white rounded-lg ring-1 ring-slate-200 shadow-sm px-4 py-3">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <TrendingUp className="h-4 w-4 text-emerald-600" />
          <span className="text-xs font-medium">Top Gain</span>
        </div>
        {stats.biggestGain ? (
          <>
            <div className="text-2xl font-bold text-emerald-700">
              +{Math.round(stats.biggestGain.gain)} pts
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {stats.biggestGain.tag}
            </p>
          </>
        ) : (
          <div className="text-lg text-slate-400">—</div>
        )}
      </div>
      
      {/* Biggest Loss */}
      <div className="bg-white rounded-lg ring-1 ring-slate-200 shadow-sm px-4 py-3">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <TrendingDown className="h-4 w-4 text-red-500" />
          <span className="text-xs font-medium">Top Loss</span>
        </div>
        {stats.biggestLoss && stats.biggestLoss.loss < 0 ? (
          <>
            <div className="text-2xl font-bold text-red-600">
              {Math.round(stats.biggestLoss.loss)} pts
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {stats.biggestLoss.tag}
            </p>
          </>
        ) : (
          <div className="text-lg text-slate-400">—</div>
        )}
      </div>
    </div>
  )
}
