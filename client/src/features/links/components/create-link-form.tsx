import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { createLinkSchema, type CreateLinkInput, type CreateLinkOutput } from "@url-shortener/shared"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Check, Copy, LinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { createLink } from "@/features/links/api"

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text)
}

function ShortenedResult({ link, onDismiss }: { link: CreateLinkOutput; onDismiss: () => void }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    copyToClipboard(link.shortUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/50 p-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Your shortened URL</p>
        <a
          href={link.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-sm font-medium text-primary hover:underline"
        >
          {link.shortUrl}
        </a>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {copied ? (
            <Check data-icon="inline-start" />
          ) : (
            <Copy data-icon="inline-start" />
          )}
          {copied ? "Copied!" : "Copy"}
        </Button>
        <Button variant="ghost" size="sm" onClick={onDismiss}>
          Dismiss
        </Button>
      </div>
    </div>
  )
}

export function CreateLinkForm() {
  const queryClient = useQueryClient()
  const [lastCreated, setLastCreated] = useState<CreateLinkOutput | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateLinkInput>({
    resolver: zodResolver(createLinkSchema),
  })

  const mutation = useMutation({
    mutationFn: createLink,
    onSuccess: (data) => {
      setLastCreated(data)
      queryClient.invalidateQueries({ queryKey: ["links"] })
      reset()
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Failed to shorten URL")
    },
  })

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col gap-4">
          <form onSubmit={handleSubmit((d) => mutation.mutate(d))}>
            <FieldGroup>
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <Field data-invalid={!!errors.longUrl || undefined}>
                    <FieldLabel htmlFor="longUrl">Shorten a URL</FieldLabel>
                    <Input
                      id="longUrl"
                      placeholder="https://example.com/very/long/url"
                      aria-invalid={!!errors.longUrl}
                      {...register("longUrl")}
                    />
                    <FieldError>{errors.longUrl?.message}</FieldError>
                  </Field>
                </div>
                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <LinkIcon data-icon="inline-start" />
                  )}
                  Shorten
                </Button>
              </div>
            </FieldGroup>
          </form>
          {lastCreated && (
            <ShortenedResult
              link={lastCreated}
              onDismiss={() => setLastCreated(null)}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
