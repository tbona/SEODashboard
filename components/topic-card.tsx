"use client"

import type { TopicCard as TopicCardType, BrandData } from "@/lib/types"
import { cn } from "@/lib/utils"

interface TopicCardProps {
  topic: TopicCardType
}

// Brand logo component - simple colored circle with initial
function BrandLogo({ brand }: { brand: string }) {
  const brandLower = brand.toLowerCase()
  const initial = brand.charAt(0).toUpperCase()
  
  // Brand-specific colors (subtle, not competing with data colors)
  const colors: Record<string, string> = {
    andersen: "bg-slate-700 text-white",
    pella: "bg-slate-500 text-white",
    marvin: "bg-slate-400 text-white",
    rba: "bg-slate-300 text-slate-700",
  }
  
  return (
    <div className={cn(
      "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
      colors[brandLower] ?? "bg-slate-200 text-slate-600"
    )}>
      {initial}
    </div>
  )
}

// Determine Andersen's standing category and styling based on lead gap vs closest competitor
function getAndersenStanding(brands: { brand: string; visibility: number }[]) {
  const andersenBrand = brands.find(b => b.brand.toLowerCase() === "andersen")
  if (!andersenBrand) return null
  
  const andersenVis = andersenBrand.visibility * 100
  const competitors = brands.filter(b => b.brand.toLowerCase() !== "andersen")
  const highestCompetitorVis = Math.max(...competitors.map(b => b.visibility * 100), 0)
  const leadGap = andersenVis - highestCompetitorVis
  const absGap = Math.abs(leadGap)
  const gapDisplay = Math.round(absGap)
  
  if (leadGap >= 16) {
    return { 
      status: "dominant", 
      label: `Andersen Dominates (+${gapDisplay} pts)`, 
      borderClass: "ring-2 ring-emerald-600", 
      headerClass: "bg-emerald-200 border-emerald-300", 
      textClass: "text-emerald-900" 
    }
  }
  if (leadGap >= 8) {
    return { 
      status: "leads-strong", 
      label: `Andersen Leads by ${gapDisplay} pts`, 
      borderClass: "ring-2 ring-emerald-500", 
      headerClass: "bg-emerald-100 border-emerald-200", 
      textClass: "text-emerald-800" 
    }
  }
  if (leadGap >= 3) {
    return { 
      status: "leads", 
      label: `Andersen Leads by ${gapDisplay} pts`, 
      borderClass: "ring-1 ring-emerald-400", 
      headerClass: "bg-emerald-50 border-emerald-100", 
      textClass: "text-emerald-700" 
    }
  }
  if (leadGap >= -2) {
    return { 
      status: "competitive", 
      label: "Near Parity", 
      borderClass: "ring-1 ring-slate-300", 
      headerClass: "bg-slate-50 border-slate-200", 
      textClass: "text-slate-600" 
    }
  }
  if (leadGap >= -7) {
    return { 
      status: "trails", 
      label: `Andersen Trails by ${gapDisplay} pts`, 
      borderClass: "ring-1 ring-amber-400", 
      headerClass: "bg-amber-50 border-amber-100", 
      textClass: "text-amber-700" 
    }
  }
  return { 
    status: "trails-strong", 
    label: `Andersen Trails by ${gapDisplay} pts`, 
    borderClass: "ring-2 ring-red-400", 
    headerClass: "bg-red-50 border-red-100", 
    textClass: "text-red-700" 
  }
}

// Individual row component with rank, logo, micro-bar
function CompetitorRow({ 
  brand, 
  rank, 
  maxVisibility 
}: { 
  brand: BrandData
  rank: number
  maxVisibility: number
}) {
  const isAndersen = brand.brand.toLowerCase() === "andersen"
  const isLeader = rank === 1
  const visibilityPct = (brand.visibility * 100).toFixed(0)
  const barWidthPct = maxVisibility > 0 ? (brand.visibility / maxVisibility) * 100 : 0
  const trendArrow = brand.trend === null ? "" : brand.trend > 0 ? "+" : ""
  const trendValue = brand.trend !== null ? `${trendArrow}${Math.round(brand.trend)}` : "—"
  
  return (
    <div className={cn(
      "w-full flex items-center gap-2 px-3 py-1.5",
      isLeader && "bg-slate-50"
    )}>
      {/* Rank number */}
      <span className={cn(
        "text-[10px] tabular-nums w-4 text-center flex-shrink-0",
        isLeader ? "text-slate-900 font-bold" : "text-slate-400 font-medium"
      )}>
        #{rank}
      </span>
      
      {/* Logo */}
      <BrandLogo brand={brand.brand} />
      
      {/* Brand name */}
      <span className={cn(
        "text-xs truncate w-16 flex-shrink-0",
        isAndersen ? "text-slate-900 font-semibold" : 
        isLeader ? "text-slate-800 font-medium" : "text-slate-600"
      )}>
        {brand.brand}
      </span>
      
      {/* Micro-bar + Visibility % */}
      <div className="flex-1 flex items-center gap-2 min-w-0">
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-slate-400 rounded-full transition-all"
            style={{ width: `${barWidthPct}%` }}
          />
        </div>
        <span className={cn(
          "text-xs tabular-nums w-9 text-right flex-shrink-0",
          isAndersen ? "text-slate-900 font-bold" : 
          isLeader ? "text-slate-800 font-semibold" : "text-slate-600 font-medium"
        )}>
          {visibilityPct}%
        </span>
      </div>
      
      {/* Trend / Point change */}
      <span className={cn(
        "text-[10px] tabular-nums w-14 text-right flex-shrink-0",
        brand.trend === null ? "text-slate-400" :
        brand.trend > 7 ? "text-emerald-700 font-semibold" :
        brand.trend >= 4 ? "text-emerald-500" :
        brand.trend < -7 ? "text-red-600 font-semibold" :
        brand.trend <= -4 ? "text-red-400" : "text-slate-400"
      )}>
        {trendValue} pts
      </span>
    </div>
  )
}

export function TopicCard({ topic }: TopicCardProps) {
  const { tag, brands, prompts } = topic
  
  // Sort brands by visibility to determine rank
  const sortedByVisibility = [...brands].sort((a, b) => b.visibility - a.visibility)
  const maxVisibility = sortedByVisibility[0]?.visibility ?? 0
  
  // Get Andersen standing
  const standing = getAndersenStanding(brands)
  
  return (
    <div className={cn(
      "flex flex-col overflow-hidden rounded-lg bg-white shadow-sm",
      standing?.borderClass ?? "ring-1 ring-slate-200"
    )}>
      {/* Topic header */}
      <div className={cn(
        "px-3 py-2.5 border-b",
        standing?.headerClass ?? "bg-slate-50 border-slate-100"
      )}>
        <h3 className="text-sm font-semibold text-slate-900 leading-tight">
          {tag}
        </h3>
        {standing && (
          <p className={cn("text-xs font-medium mt-1", standing.textClass)}>
            {standing.label}
          </p>
        )}
      </div>
      
      {/* Competitor rows - sorted by rank */}
      <div className="flex flex-col py-1 bg-white divide-y divide-slate-100">
        {sortedByVisibility.map((brand, index) => (
          <CompetitorRow 
            key={brand.brand} 
            brand={brand} 
            rank={index + 1}
            maxVisibility={maxVisibility}
          />
        ))}
      </div>
    </div>
  )
}
