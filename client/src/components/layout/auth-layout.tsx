import { Outlet } from "react-router"
import { Link2 } from "lucide-react"

export function AuthLayout() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex items-center justify-center gap-2">
          <Link2 className="h-6 w-6 text-primary" />
          <span className="text-xl font-semibold">Snip</span>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
