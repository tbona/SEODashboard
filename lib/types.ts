export interface RawDataRow {
  Tag: string
  Mentions: number
  "Share of Voice": number
  Visibility: number
  "Avg. Position": number
  Prompts: number
  Brand: string
  Date: string
}

export interface ProcessedData {
  tag: string
  mentions: number
  shareOfVoice: number
  visibility: number
  avgPosition: number
  prompts: number
  brand: string
  date: string
}

export interface BrandData {
  brand: string
  shareOfVoice: number
  visibility: number
  trend: number | null
  trendLabel: string
}

export interface TopicCard {
  tag: string
  visibility: number
  mentions: number
  prompts: number
  brands: BrandData[]
}

export type SortOption =
  | "highest-andersen-sov"
  | "lowest-andersen-sov"
  | "biggest-andersen-gain"
  | "biggest-andersen-loss"
  | "highest-visibility"
  | "most-mentions"

export interface SummaryStats {
  overallAndersenSOV: number
  overallAndersenVisibility: number
  topicsAndersenLeads: number
  topicsAndersenLosing: number
  biggestGain: { tag: string; gain: number } | null
  biggestLoss: { tag: string; loss: number } | null
}
