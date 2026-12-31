"use client"

import { useState } from "react"

import { Panel, PanelBody, PanelHeader } from "@/components/admin/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { WebFunnel } from "@/lib/analytics/admin-metrics"

import { countryName, formatCount, formatPercent, percentOf } from "./format"

const DIMENSIONS = {
  source: "By source",
  country: "By country",
  device: "By device",
} as const

type Dimension = keyof typeof DIMENSIONS

const DEVICE_LABELS: Record<string, string> = {
  mac: "Mac",
  desktop_other: "Windows, Linux, ChromeOS",
  mobile: "Phone or tablet",
}

function rowLabel(dimension: Dimension, key: string): string {
  if (key === "unknown") return "Unknown"
  if (dimension === "device") return DEVICE_LABELS[key] ?? key
  if (dimension === "country") return countryName(key)
  return key.replaceAll("_", " ")
}

/** Visit → download click → checkout start, split three ways. */
export function WebFunnelPanel({ funnel }: { funnel: WebFunnel }) {
  const [dimension, setDimension] = useState<Dimension>("source")
  const rows = funnel[dimension]

  return (
    <Panel>
      <PanelHeader
        title="Website funnel"
        description={`${dimension === "device" ? "All visits" : "Visits on a Mac"}, estimated from a 10% sample. Installs, trials, purchases and refunds aren’t measured here.`}
        actions={
          <Select
            value={dimension}
            onValueChange={(value) => setDimension(value as Dimension)}
          >
            <SelectTrigger size="sm" aria-label="Split the funnel">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {Object.entries(DIMENSIONS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
      <PanelBody>
        {rows.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-ink-soft">
            No visits with device data in this range yet.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{DIMENSIONS[dimension].slice(3)}</TableHead>
                <TableHead className="text-right">Visits</TableHead>
                <TableHead className="text-right">Clicked download</TableHead>
                <TableHead className="text-right">Started checkout</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.key}>
                  <TableCell className="capitalize">
                    {rowLabel(dimension, row.key)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(row.visits)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(row.downloads)}{" "}
                    <span className="text-ink-soft">
                      {formatPercent(percentOf(row.downloads, row.visits))}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(row.checkouts)}{" "}
                    <span className="text-ink-soft">
                      {formatPercent(percentOf(row.checkouts, row.visits))}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </PanelBody>
    </Panel>
  )
}
