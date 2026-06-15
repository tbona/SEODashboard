import type { ProcessedData, TopicCard, BrandData, SummaryStats, SortOption } from "./types"

// Normalize date string to consistent format "MMM-YY" (e.g., "Apr-26")
function normalizeDateStr(dateStr: string): string {
  const months: Record<string, string> = {
    jan: "Jan", feb: "Feb", mar: "Mar", apr: "Apr", may: "May", jun: "Jun",
    jul: "Jul", aug: "Aug", sep: "Sep", oct: "Oct", nov: "Nov", dec: "Dec"
  }
  
  // Handle "MMM-YY" format like "Apr-26"
  const match1 = dateStr.match(/^([A-Za-z]{3})-(\d{2})$/i)
  if (match1) {
    const month = months[match1[1].toLowerCase()]
    if (month) return `${month}-${match1[2]}`
  }
  
  // Handle "DD-MMM" or "YY-MMM" format like "26-Apr"
  const match2 = dateStr.match(/^(\d{2})-([A-Za-z]{3})$/i)
  if (match2) {
    const month = months[match2[2].toLowerCase()]
    if (month) return `${month}-${match2[1]}`
  }
  
  return dateStr
}

// Helper to find a column by various possible names (case-insensitive)
function findColumn(row: Record<string, string>, ...names: string[]): string {
  const keys = Object.keys(row)
  for (const name of names) {
    const found = keys.find(k => k.toLowerCase().replace(/[_\s.]/g, "") === name.toLowerCase().replace(/[_\s.]/g, ""))
    if (found && row[found]) return row[found]
  }
  return ""
}

export function parseCSVData(rawData: Record<string, string>[]): ProcessedData[] {
  if (rawData.length === 0) return []
  
  return rawData.map((row) => {
    // Try multiple column name variations.
    // Citation exports use "Source Visibility" as the primary metric (no Share of Voice).
    let sovStr = findColumn(row, "Share of Voice", "ShareOfVoice", "SOV", "share_of_voice", "Source Visibility", "SourceVisibility")
    let visStr = findColumn(row, "Source Visibility", "SourceVisibility", "Visibility", "vis", "visibility_score")
    
    let sov = parseFloat(sovStr || "0")
    let vis = parseFloat(visStr || "0")
    
    // If values are > 1, they're likely percentages (e.g., 42 instead of 0.42)
    if (sov > 1) sov = sov / 100
    if (vis > 1) vis = vis / 100
    
    const tag = findColumn(row, "Tag", "Topic", "tag", "topic", "Keyword")
    const brand = findColumn(row, "Brand", "brand", "Company", "company")
    const rawDate = findColumn(row, "Date", "date", "Month", "month", "Period", "period")
    // Normalize date format (handle both "26-Apr" and "Apr-26")
    const date = normalizeDateStr(rawDate)
    
    return {
      tag,
      mentions: parseInt(findColumn(row, "Responses with Citation", "ResponsesWithCitation", "Citations", "Mentions", "mentions", "Count", "count") || "0", 10),
      shareOfVoice: sov,
      visibility: vis,
      avgPosition: parseFloat(findColumn(row, "Avg. Position", "AvgPosition", "Position", "avg_position", "Avg Position") || "0"),
      prompts: parseInt(findColumn(row, "Total Responses", "TotalResponses", "Prompts", "prompts", "Queries", "queries") || "0", 10),
      brand,
      date,
    }
  }).filter(row => row.tag && row.brand) // Filter out rows missing required fields
}

export function aggregateData(data: ProcessedData[]): ProcessedData[] {
  const aggregated = new Map<string, ProcessedData & { count: number }>()
  
  data.forEach((row) => {
    const key = `${row.tag}|${row.brand}|${row.date}`
    const existing = aggregated.get(key)
    
    if (existing) {
      existing.shareOfVoice += row.shareOfVoice
      existing.visibility += row.visibility
      existing.avgPosition += row.avgPosition
      existing.mentions += row.mentions
      existing.prompts += row.prompts
      existing.count++
    } else {
      aggregated.set(key, { ...row, count: 1 })
    }
  })
  
  return Array.from(aggregated.values()).map(({ count, ...row }) => ({
    ...row,
    shareOfVoice: row.shareOfVoice / count,
    visibility: row.visibility / count,
    avgPosition: row.avgPosition / count,
  }))
}

// Parse date string like "Apr-26" or "Mar-26" into a sortable value
function parseDateForSort(dateStr: string): number {
  const normalized = normalizeDateStr(dateStr)
  const months: Record<string, number> = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  }
  
  // Try to parse "MMM-YY" format like "Apr-26"
  const match = normalized.match(/^([A-Za-z]{3})-(\d{2})$/i)
  if (match) {
    const month = months[match[1].toLowerCase()]
    const year = parseInt(match[2], 10) + 2000 // Assume 20xx
    if (month !== undefined) {
      return year * 12 + month
    }
  }
  
  // Try ISO format "YYYY-MM"
  const isoMatch = dateStr.match(/^(\d{4})-(\d{2})$/)
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10)
    const month = parseInt(isoMatch[2], 10) - 1
    return year * 12 + month
  }
  
  // Fallback: try Date parsing
  const date = new Date(dateStr)
  if (!isNaN(date.getTime())) {
    return date.getFullYear() * 12 + date.getMonth()
  }
  
  // Last resort: alphabetical
  return 0
}

export function getAvailableDates(data: ProcessedData[]): string[] {
  const dates = [...new Set(data.map((d) => d.date))]
  return dates.sort((a, b) => parseDateForSort(a) - parseDateForSort(b))
}

export function getAvailableBrands(data: ProcessedData[]): string[] {
  return [...new Set(data.map((d) => d.brand))].sort()
}

export function getAvailableTags(data: ProcessedData[]): string[] {
  return [...new Set(data.map((d) => d.tag))].sort()
}

export function buildTopicCards(
  data: ProcessedData[],
  selectedDate: string,
  priorDate: string | null
): TopicCard[] {
  const currentData = data.filter((d) => d.date === selectedDate)
  const priorData = priorDate ? data.filter((d) => d.date === priorDate) : []
  
  // Map prior visibility values for trend calculation
  const priorMap = new Map<string, number>()
  priorData.forEach((d) => {
    priorMap.set(`${d.tag}|${d.brand}`, d.visibility)
  })
  
  const tagGroups = new Map<string, ProcessedData[]>()
  currentData.forEach((d) => {
    const existing = tagGroups.get(d.tag) || []
    existing.push(d)
    tagGroups.set(d.tag, existing)
  })
  
  return Array.from(tagGroups.entries()).map(([tag, rows]) => {
    const totalVisibility = rows.reduce((sum, r) => sum + r.visibility, 0) / rows.length
    const totalMentions = rows.reduce((sum, r) => sum + r.mentions, 0)
    const totalPrompts = rows.reduce((sum, r) => sum + r.prompts, 0)
    
    const brands: BrandData[] = rows.map((r) => {
      const priorKey = `${r.tag}|${r.brand}`
      const priorVis = priorMap.get(priorKey)
      // Trend = change in visibility percentage points (values are already 0-1, multiply by 100)
      const trend = priorVis !== undefined ? (r.visibility - priorVis) * 100 : null
      
      let trendLabel = "—"
      if (trend !== null) {
        const sign = trend >= 0 ? "+" : ""
        trendLabel = `${sign}${Math.round(trend)} pts`
      } else if (!priorDate) {
        trendLabel = "—"
      } else {
        trendLabel = "New"
      }
      
      return {
        brand: r.brand,
        shareOfVoice: r.shareOfVoice,
        visibility: r.visibility,
        trend,
        trendLabel,
      }
    })
    
    // Sort brands by visibility descending
    brands.sort((a, b) => b.visibility - a.visibility)
    
    return {
      tag,
      visibility: totalVisibility,
      mentions: totalMentions,
      prompts: totalPrompts,
      brands,
    }
  })
}

export function getTrendColor(trend: number | null): string {
  if (trend === null) return "bg-slate-400/90"
  if (trend >= 8) return "bg-emerald-600/90"
  if (trend >= 3) return "bg-emerald-500/90"
  if (trend >= -2) return "bg-slate-400/90"
  if (trend >= -7) return "bg-amber-500/90"
  return "bg-red-500/90"
}

export function getTrendColorClass(trend: number | null): string {
  if (trend === null) return "gray"
  if (trend >= 8) return "dark-green"
  if (trend >= 3) return "light-green"
  if (trend >= -2) return "gray"
  if (trend >= -7) return "orange"
  return "red"
}

export function filterTopicCards(
  cards: TopicCard[],
  searchQuery: string,
  brandFilter: string | null
): TopicCard[] {
  let filtered = cards
  
  if (searchQuery) {
    const query = searchQuery.toLowerCase()
    filtered = filtered.filter((c) => c.tag.toLowerCase().includes(query))
  }
  
  if (brandFilter) {
    filtered = filtered.filter((c) => c.brands.some((b) => b.brand === brandFilter))
  }
  
  return filtered
}

// Helper to find Andersen brand (case-insensitive)
function findAndersen(brands: BrandData[]): BrandData | undefined {
  return brands.find((br) => br.brand.toLowerCase() === "andersen")
}

export function sortTopicCards(cards: TopicCard[], sortOption: SortOption): TopicCard[] {
  const sorted = [...cards]
  
  switch (sortOption) {
    case "highest-andersen-sov":
      return sorted.sort((a, b) => {
        const aSOV = findAndersen(a.brands)?.shareOfVoice || 0
        const bSOV = findAndersen(b.brands)?.shareOfVoice || 0
        return bSOV - aSOV
      })
    case "lowest-andersen-sov":
      return sorted.sort((a, b) => {
        const aSOV = findAndersen(a.brands)?.shareOfVoice || 0
        const bSOV = findAndersen(b.brands)?.shareOfVoice || 0
        return aSOV - bSOV
      })
    case "biggest-andersen-gain":
      return sorted.sort((a, b) => {
        const aTrend = findAndersen(a.brands)?.trend || 0
        const bTrend = findAndersen(b.brands)?.trend || 0
        return bTrend - aTrend
      })
    case "biggest-andersen-loss":
      return sorted.sort((a, b) => {
        const aTrend = findAndersen(a.brands)?.trend || 0
        const bTrend = findAndersen(b.brands)?.trend || 0
        return aTrend - bTrend
      })
    case "highest-visibility":
      return sorted.sort((a, b) => b.visibility - a.visibility)
    case "most-mentions":
      return sorted.sort((a, b) => b.mentions - a.mentions)
    default:
      return sorted
  }
}

export function calculateSummaryStats(
  cards: TopicCard[],
  data: ProcessedData[],
  selectedDate: string
): SummaryStats {
  const currentData = data.filter((d) => d.date === selectedDate)
  
  // Overall Andersen SOV (average across all topics)
  const andersenData = currentData.filter((d) => d.brand.toLowerCase() === "andersen")
  const overallAndersenSOV = andersenData.length > 0
    ? andersenData.reduce((sum, d) => sum + d.shareOfVoice, 0) / andersenData.length
    : 0
  
  // Overall Andersen Visibility
  const overallAndersenVisibility = andersenData.length > 0
    ? andersenData.reduce((sum, d) => sum + d.visibility, 0) / andersenData.length
    : 0
  
  // Topics Andersen leads
  const topicsAndersenLeads = cards.filter((c) => {
    const sorted = [...c.brands].sort((a, b) => b.shareOfVoice - a.shareOfVoice)
    return sorted[0]?.brand.toLowerCase() === "andersen"
  }).length

  // Topics losing momentum: Andersen's citation % declined vs. the prior period
  const topicsAndersenLosing = cards.filter((c) => {
    const andersen = findAndersen(c.brands)
    return andersen !== undefined && andersen.trend !== null && andersen.trend < 0
  }).length
  
  // Biggest gain and loss
  let biggestGain: { tag: string; gain: number } | null = null
  let biggestLoss: { tag: string; loss: number } | null = null
  
  cards.forEach((c) => {
    const andersen = findAndersen(c.brands)
    if (andersen && andersen.trend !== null) {
      if (!biggestGain || andersen.trend > biggestGain.gain) {
        biggestGain = { tag: c.tag, gain: andersen.trend }
      }
      if (!biggestLoss || andersen.trend < biggestLoss.loss) {
        biggestLoss = { tag: c.tag, loss: andersen.trend }
      }
    }
  })
  
  return {
    overallAndersenSOV,
    overallAndersenVisibility,
    topicsAndersenLeads,
    topicsAndersenLosing,
    biggestGain,
    biggestLoss,
  }
}
