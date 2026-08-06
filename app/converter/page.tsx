"use client"

import { useState, useCallback } from "react"
import Papa from "papaparse"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Upload, Download, X, FileText, Check } from "lucide-react"

interface ParsedFile {
  filename: string
  brand: string
  date: string
  rows: Record<string, string>[]
  rowCount: number
}

// Parse brand and date from filename like "Andersen April 2026 tags_overview..."
function parseFilename(filename: string): { brand: string; date: string } {
  // Remove file extension
  const name = filename.replace(/\.[^/.]+$/, "")
  
  // Known brands to look for
  const brands = ["Andersen", "Pella", "Marvin", "RBA", "Renewal by Andersen"]
  
  // Month mappings
  const months: Record<string, string> = {
    january: "Jan", february: "Feb", march: "Mar", april: "Apr",
    may: "May", june: "Jun", july: "Jul", august: "Aug",
    september: "Sep", october: "Oct", november: "Nov", december: "Dec",
    jan: "Jan", feb: "Feb", mar: "Mar", apr: "Apr",
    jun: "Jun", jul: "Jul", aug: "Aug", sep: "Sep",
    oct: "Oct", nov: "Nov", dec: "Dec"
  }
  
  // Find brand
  let brand = ""
  for (const b of brands) {
    if (name.toLowerCase().includes(b.toLowerCase())) {
      brand = b
      break
    }
  }
  
  // Find date (month + year pattern)
  let date = ""
  const dateMatch = name.match(/(\w+)\s*(\d{4}|\d{2})/i)
  if (dateMatch) {
    const monthStr = dateMatch[1].toLowerCase()
    const yearStr = dateMatch[2]
    const month = months[monthStr]
    if (month) {
      // Convert year to 2-digit format
      const year = yearStr.length === 4 ? yearStr.slice(-2) : yearStr
      date = `${month}-${year}`
    }
  }
  
  return { brand, date }
}

export default function ConverterPage() {
  const [parsedFiles, setParsedFiles] = useState<ParsedFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsProcessing(true)
    const fileArray = Array.from(files)
    let processed = 0

    fileArray.forEach((file) => {
      const { brand, date } = parseFilename(file.name)

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const rawRows = results.data as Record<string, string>[]

          // Find the Tag column key (case-insensitive)
          const tagKey = rawRows.length > 0
            ? Object.keys(rawRows[0]).find((k) => k.trim().toLowerCase() === "tag")
            : undefined

          // Keep only rows whose Tag starts with "AW Core_", then strip the prefix
          const rows = rawRows
            .filter((row) => {
              const tag = tagKey ? (row[tagKey] ?? "") : ""
              return tag.trim().startsWith("AW Core_")
            })
            .map((row) => {
              if (!tagKey) return row
              const tag = (row[tagKey] ?? "").trim()
              return { ...row, [tagKey]: tag.replace(/^AW Core_/, "") }
            })

          setParsedFiles((prev) => [
            ...prev,
            {
              filename: file.name,
              brand,
              date,
              rows,
              rowCount: rows.length,
            },
          ])

          processed++
          if (processed === fileArray.length) {
            setIsProcessing(false)
          }
        },
        error: () => {
          processed++
          if (processed === fileArray.length) {
            setIsProcessing(false)
          }
        },
      })
    })

    // Reset file input
    e.target.value = ""
  }, [])

  const removeFile = (index: number) => {
    setParsedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const updateBrand = (index: number, brand: string) => {
    setParsedFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, brand } : f))
    )
  }

  const updateDate = (index: number, date: string) => {
    setParsedFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, date } : f))
    )
  }

  const downloadCombinedCSV = () => {
    if (parsedFiles.length === 0) return

    // Combine all rows with Brand and Date columns added
    const allRows: Record<string, string>[] = []
    
    parsedFiles.forEach((file) => {
      file.rows.forEach((row) => {
        allRows.push({
          ...row,
          Brand: file.brand,
          Date: file.date,
        })
      })
    })

    // Preserve the original column headers from the source export (whatever
    // SEMRush named them) so values aren't dropped, then append Brand and Date.
    const originalColumns = parsedFiles[0]?.rows[0]
      ? Object.keys(parsedFiles[0].rows[0]).filter((k) => k !== "Brand" && k !== "Date")
      : []
    const columns = [...originalColumns, "Brand", "Date"]

    // Convert to CSV
    const csv = Papa.unparse(allRows, { columns })

    // Download
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `combined_visibility_data_${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const totalRows = parsedFiles.reduce((sum, f) => sum + f.rowCount, 0)

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">SEMRush CSV Converter</h1>
          <p className="text-slate-600 mt-1">
            Upload SEMRush export files to add Brand and Date columns automatically
          </p>
        </div>

        {/* Upload Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Upload Files</CardTitle>
            <CardDescription>
              Upload one or more SEMRush CSV exports. The brand and date will be extracted from the filename
              (e.g., &quot;Andersen April 2026 tags_overview.csv&quot;).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
              <p className="text-xs font-semibold text-blue-900">Where to pull data in SEMRush</p>
              <p className="text-xs text-blue-800 mt-1 leading-relaxed">
                Go to <span className="font-medium">AIO Enterprise &gt; Prompt Tracking &gt; Sources &gt; Citations &gt; Sources by Tag</span>.
                Filter to <span className="font-medium">Date</span>, <span className="font-medium">Model</span>, and your{" "}
                <span className="font-medium">Tags</span> list in the menu, then export the results from the Tags Overview module.
              </p>
            </div>
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-slate-400 transition-colors">
              <input
                type="file"
                accept=".csv"
                multiple
                onChange={handleFileUpload}
                className="sr-only"
                id="csv-upload"
                disabled={isProcessing}
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="h-10 w-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-700">
                  {isProcessing ? "Processing..." : "Click to upload or drag and drop"}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  CSV files only. Select multiple files at once.
                </p>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Uploaded Files List */}
        {parsedFiles.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Uploaded Files ({parsedFiles.length})</CardTitle>
              <CardDescription>
                Review and edit the detected brand and date for each file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {parsedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg"
                  >
                    <FileText className="h-5 w-5 text-slate-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">
                        {file.filename}
                      </p>
                      <p className="text-xs text-slate-500">{file.rowCount} rows</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={file.brand}
                        onChange={(e) => updateBrand(index, e.target.value)}
                        placeholder="Brand"
                        className="w-24 px-2 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-slate-400"
                      />
                      <input
                        type="text"
                        value={file.date}
                        onChange={(e) => updateDate(index, e.target.value)}
                        placeholder="Date"
                        className="w-20 px-2 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-slate-400"
                      />
                      {file.brand && file.date && (
                        <Check className="h-4 w-4 text-emerald-500" />
                      )}
                      <button
                        onClick={() => removeFile(index)}
                        className="p-1 text-slate-400 hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Download Section */}
        {parsedFiles.length > 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Ready to export {totalRows} rows from {parsedFiles.length} file(s)
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Brand and Date columns will be added to each row
                  </p>
                </div>
                <Button onClick={downloadCombinedCSV} className="gap-2">
                  <Download className="h-4 w-4" />
                  Download Combined CSV
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Back link */}
        <div className="mt-8 text-center">
          <a href="/" className="text-sm text-slate-500 hover:text-slate-700">
            ← Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}
