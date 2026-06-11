"use client"

import { useState, useMemo, useCallback } from "react"
import Papa from "papaparse"
import { SummaryCards } from "@/components/summary-cards"
import { TopicCard } from "@/components/topic-card"
import { DashboardControls } from "@/components/dashboard-controls"
import { ColorLegend } from "@/components/color-legend"
import { sampleData } from "@/lib/sample-data"
import {
  parseCSVData,
  aggregateData,
  getAvailableDates,
  getAvailableBrands,
  buildTopicCards,
  filterTopicCards,
  sortTopicCards,
  calculateSummaryStats,
} from "@/lib/data-utils"
import type { ProcessedData, SortOption } from "@/lib/types"

export default function Dashboard() {
  const [data, setData] = useState<ProcessedData[]>(sampleData)
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [brandFilter, setBrandFilter] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortOption, setSortOption] = useState<SortOption>("highest-andersen-visibility")

  // Derived state
  const dates = useMemo(() => getAvailableDates(data), [data])
  const brands = useMemo(() => getAvailableBrands(data), [data])
  
  // Set initial date if not set
  const currentDate = selectedDate || dates[dates.length - 1] || ""
  const priorDate = useMemo(() => {
    const currentIndex = dates.indexOf(currentDate)
    return currentIndex > 0 ? dates[currentIndex - 1] : null
  }, [dates, currentDate])

  // Build topic cards
  const topicCards = useMemo(
    () => buildTopicCards(data, currentDate, priorDate),
    [data, currentDate, priorDate]
  )

  // Filter and sort
  const filteredCards = useMemo(
    () => filterTopicCards(topicCards, searchQuery, brandFilter),
    [topicCards, searchQuery, brandFilter]
  )

  const sortedCards = useMemo(
    () => sortTopicCards(filteredCards, sortOption),
    [filteredCards, sortOption]
  )

  // Calculate summary stats
  const summaryStats = useMemo(
    () => calculateSummaryStats(topicCards, data, currentDate),
    [topicCards, data, currentDate]
  )

  // Handle CSV upload
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = parseCSVData(results.data as Record<string, string>[])
        const aggregated = aggregateData(parsed)
        setData(aggregated)
        setSelectedDate("")
        setBrandFilter(null)
        setSearchQuery("")
      },
      error: (error) => {
        console.error("CSV parsing error:", error)
      },
    })

    // Reset file input
    e.target.value = ""
  }, [])

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="max-w-[1800px] mx-auto px-4 py-5">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Competitive Visibility & Momentum Map
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              AI-powered topic visibility analysis across competitive landscape
            </p>
          </div>
          <a 
            href="/converter" 
            className="text-sm text-slate-600 hover:text-slate-900 underline underline-offset-2"
          >
            CSV Converter Tool
          </a>
        </div>

        {/* Controls */}
        <div className="mb-4">
          <DashboardControls
            dates={dates}
            brands={brands}
            selectedDate={currentDate}
            brandFilter={brandFilter}
            searchQuery={searchQuery}
            sortOption={sortOption}
            onDateChange={setSelectedDate}
            onBrandFilterChange={setBrandFilter}
            onSearchChange={setSearchQuery}
            onSortChange={setSortOption}
            onFileUpload={handleFileUpload}
          />
        </div>

        {/* Summary Cards */}
        <div className="mb-4">
          <SummaryCards stats={summaryStats} />
        </div>

        {/* Legend */}
        <div className="mb-5">
          <ColorLegend />
        </div>

        {/* Topic Cards Grid */}
        {sortedCards.length > 0 ? (
          <div className="grid grid-cols-4 gap-4">
            {sortedCards.map((topic) => (
              <TopicCard key={topic.tag} topic={topic} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg ring-1 ring-slate-200 shadow-sm">
            <p className="text-slate-500">
              {searchQuery || brandFilter
                ? "No topics match your filters"
                : "Upload a CSV file to get started"}
            </p>
          </div>
        )}

        {/* Footer Note */}
        <div className="mt-5 text-center text-xs text-slate-400">
          Showing {sortedCards.length} of {topicCards.length} topics
          {currentDate && ` • Data for ${currentDate}`}
          {priorDate && ` • Comparing to ${priorDate}`}
        </div>
      </div>
    </div>
  )
}
