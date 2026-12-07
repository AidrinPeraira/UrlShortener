import { CreateLinkForm } from "@/features/links/components/create-link-form"
import { LinksTable } from "@/features/links/components/links-table"

export function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <CreateLinkForm />
      <LinksTable />
    </div>
  )
}
