import { Outlet, Link, useNavigate } from "react-router"
import { Link2, Settings, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/features/auth/auth-store"
import { logout } from "@/features/auth/api"
import { getRefreshToken } from "@/lib/tokens"
import { toast } from "sonner"

export function AppLayout() {
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      const refreshToken = getRefreshToken()
      if (refreshToken) {
        await logout({ refreshToken })
      }
    } catch {
      // Best-effort — clear local state regardless
    } finally {
      clearAuth()
      navigate("/login")
      toast.success("Logged out")
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            <span className="text-lg font-semibold">Snip</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {user?.name}
            </span>
            <Button variant="ghost" size="icon" asChild>
              <Link to="/settings">
                <Settings className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
