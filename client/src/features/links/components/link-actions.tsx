import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { MoreHorizontal, Power, PowerOff, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { activateLink, deactivateLink, deleteLink } from "@/features/links/api"

export function LinkActions({
  id,
  status,
}: {
  id: string
  status: string
}) {
  const queryClient = useQueryClient()

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["links"] })

  const activateMutation = useMutation({
    mutationFn: () => activateLink(id),
    onSuccess: () => {
      toast.success("Link activated")
      invalidate()
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message ?? "Failed to activate"),
  })

  const deactivateMutation = useMutation({
    mutationFn: () => deactivateLink(id),
    onSuccess: () => {
      toast.success("Link deactivated")
      invalidate()
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message ?? "Failed to deactivate"),
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteLink(id),
    onSuccess: () => {
      toast.success("Link deleted")
      invalidate()
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message ?? "Failed to delete"),
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          {status === "active" ? (
            <DropdownMenuItem
              onClick={() => deactivateMutation.mutate()}
              disabled={deactivateMutation.isPending}
            >
              <PowerOff data-icon="inline-start" />
              Deactivate
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              onClick={() => activateMutation.mutate()}
              disabled={activateMutation.isPending}
            >
              <Power data-icon="inline-start" />
              Activate
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            variant="destructive"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            <Trash2 data-icon="inline-start" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
