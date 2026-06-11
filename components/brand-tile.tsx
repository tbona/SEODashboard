"use client"

import type { BrandData } from "@/lib/types"
import { getTrendColor } from "@/lib/data-utils"
import { cn } from "@/lib/utils"

interface BrandTileProps {
  brand: BrandData
  style?: React.CSSProperties
  className?: string
}

export function BrandTile({ brand, style, className }: BrandTileProps) {
  const colorClass = getTrendColor(brand.trend)
  const visibilityPct = (brand.visibility * 100).toFixed(0)
  const isAndersen = brand.brand.toLowerCase() === "andersen"
  
  // Trend display
  const trendArrow = brand.trend === null ? "" : brand.trend > 0 ? "+" : ""
  const trendValue = brand.trend !== null ? `${trendArrow}${Math.round(brand.trend)}` : "—"
  
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-1.5 relative",
        colorClass,
        // Andersen gets a subtle white outline to stand out
        isAndersen && "ring-2 ring-white/60 ring-inset",
        className
      )}
      style={style}
    >
      {/* Visibility % - Primary metric */}
      <div className={cn(
        "font-bold text-base leading-none text-white",
        isAndersen && "text-white"
      )}>
        {visibilityPct}%
      </div>
      {/* Brand name - Andersen gets bolder treatment */}
      <div className={cn(
        "text-[10px] leading-tight mt-0.5 truncate max-w-full",
        isAndersen ? "text-white font-bold" : "text-white/90 font-medium"
      )}>
        {brand.brand}
      </div>
      {/* Trend in pts - Momentum indicator */}
      <div className="text-white/75 text-[9px] leading-tight mt-0.5">
        {trendValue} pts
      </div>
    </div>
  )
}
