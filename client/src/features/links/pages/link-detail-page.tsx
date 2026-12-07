import { useState } from "react"
import { useParams, useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getLinkById } from "@/features/links/api"
import { ClicksChart } from "@/features/links/components/clicks-chart"
import { ReferrersChart } from "@/features/links/components/referrers-chart"
import { BrowsersChart } from "@/features/links/components/browsers-chart"
import { CountriesChart } from "@/features/links/components/countries-chart"

export function LinkDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [granularity, setGranularity] = useState<"day" | "hour">("day")

  const { data, isLoading } = useQuery({
    queryKey: ["links", id, { granularity }],
    queryFn: () => getLinkById(id!, { granularity }),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="py-24 text-center text-muted-foreground">
        Link not found
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
          <ArrowLeft />
        </Button>
        <h1 className="text-2xl font-semibold">Link Analytics</h1>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="font-mono">{data.shortCode}</CardTitle>
              <CardDescription className="mt-1 max-w-lg truncate">
                {data.longUrl}
              </CardDescription>
            </div>
            <Badge variant={data.status === "active" ? "default" : "secondary"}>
              {data.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-muted-foreground">Short URL</span>
              <a
                href={data.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 font-medium text-primary hover:underline"
              >
                {data.shortUrl}
                <ExternalLink className="size-3" />
              </a>
            </div>
            <div>
              <span className="text-muted-foreground">Total clicks</span>
              <p className="text-2xl font-bold">{data.totalClicks}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Created</span>
              <p className="font-medium">
                {new Date(data.createdAt).toLocaleDateString()}
              </p>
            </div>
            {data.expiresAt && (
              <div>
                <span className="text-muted-foreground">Expires</span>
                <p className="font-medium">
                  {new Date(data.expiresAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Analytics</h2>
        <Select
          value={granularity}
          onValueChange={(v) => setGranularity(v as "day" | "hour")}
        >
          <SelectTrigger className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Daily</SelectItem>
            <SelectItem value="hour">Hourly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ClicksChart data={data.clicksOverTime} />

      <div className="grid gap-6 md:grid-cols-2">
        <ReferrersChart data={data.referrers} />
        <BrowsersChart data={data.browsers} />
      </div>

      <CountriesChart data={data.countries} />
    </div>
  )
}
