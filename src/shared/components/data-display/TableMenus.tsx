import type { ReactElement, ReactNode } from 'react'
import { EllipsisVertical } from 'lucide-react'
import { Button } from '../ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '../ui/dropdown-menu'

function TableMenu({ trigger, children }: { trigger: ReactElement; children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}

type RowActionsMenuProps = {
  rowLabel: string
  actions: readonly { label: string; onSelect: () => void; disabled?: boolean }[]
}

export function RowActionsMenu({ rowLabel, actions }: RowActionsMenuProps) {
  return (
    <TableMenu trigger={
      <Button type="button" size="icon-sm" variant="outline" aria-label={'More actions for ' + rowLabel}>
        <EllipsisVertical />
      </Button>
    }>
      {actions.map(({ label, onSelect, disabled }) => (
        <DropdownMenuItem key={label} disabled={disabled} onSelect={onSelect}>{label}</DropdownMenuItem>
      ))}
    </TableMenu>
  )
}
