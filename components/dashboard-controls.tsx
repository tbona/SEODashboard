"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Upload, Search } from "lucide-react"
import type { SortOption } from "@/lib/types"

interface DashboardControlsProps {
  dates: string[]
  brands: string[]
  selectedDate: string
  brandFilter: string | null
  searchQuery: string
  sortOption: SortOption
  onDateChange: (date: string) => void
  onBrandFilterChange: (brand: string | null) => void
  onSearchChange: (query: string) => void
  onSortChange: (sort: SortOption) => void
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
}

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "highest-andersen-visibility", label: "Highest Andersen Vis" },
  { value: "lowest-andersen-visibility", label: "Lowest Andersen Vis" },
  { value: "biggest-andersen-gain", label: "Biggest Andersen Gain" },
  { value: "biggest-andersen-loss", label: "Biggest Andersen Loss" },
  { value: "highest-visibility", label: "Highest Topic Vis" },
  { value: "most-mentions", label: "Most Mentions" },
]

export function DashboardControls({
  dates,
  brands,
  selectedDate,
  brandFilter,
  searchQuery,
  sortOption,
  onDateChange,
  onBrandFilterChange,
  onSearchChange,
  onSortChange,
  onFileUpload,
}: DashboardControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* CSV Upload */}
      <div>
        <input
          type="file"
          accept=".csv"
          onChange={onFileUpload}
          className="sr-only"
          id="csv-upload"
        />
        <Button variant="outline" size="sm" className="gap-1.5 h-7 text-xs" asChild>
          <label htmlFor="csv-upload" className="cursor-pointer">
            <Upload className="h-3 w-3" />
            Upload
          </label>
        </Button>
      </div>

      {/* Date Selector */}
      <Select value={selectedDate} onValueChange={onDateChange}>
        <SelectTrigger className="w-[100px] h-7 text-xs">
          <SelectValue placeholder="Date" />
        </SelectTrigger>
        <SelectContent>
          {dates.map((date) => (
            <SelectItem key={date} value={date}>
              {date}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Brand Filter */}
      <Select
        value={brandFilter || "all"}
        onValueChange={(v) => onBrandFilterChange(v === "all" ? null : v)}
      >
        <SelectTrigger className="w-[110px] h-7 text-xs">
          <SelectValue placeholder="All Brands" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Brands</SelectItem>
          {brands.map((brand) => (
            <SelectItem key={brand} value={brand}>
              {brand}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Tag Search */}
      <div className="relative">
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
        <Input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-7 w-[120px] h-7 text-xs"
        />
      </div>

      {/* Sort Options */}
      <Select value={sortOption} onValueChange={(v) => onSortChange(v as SortOption)}>
        <SelectTrigger className="w-[160px] h-7 text-xs">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          {sortOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
