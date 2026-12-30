import { Fragment, type ReactElement, type ReactNode } from 'react'
import { EllipsisVertical, type LucideIcon } from 'lucide-react'
import { Button } from '../ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '../ui/dropdown-menu'

function TableMenu({ trigger, children }: { trigger: ReactElement; children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} collisionPadding={8} className="w-60 rounded-xl border border-border bg-popover p-1.5 shadow-lg ring-0">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}

type RowActionsMenuProps = {
  rowLabel: string
  actions: readonly { label: string; onSelect: () => void; disabled?: boolean; icon?: LucideIcon; separatorBefore?: boolean }[]
}

export function RowActionsMenu({ rowLabel, actions }: RowActionsMenuProps) {
  return (
    <TableMenu trigger={
      <Button type="button" size="icon-sm" variant="outline" aria-label={'More actions for ' + rowLabel}>
        <EllipsisVertical />
      </Button>
    }>
      <DropdownMenuLabel className="truncate px-2.5 py-2 text-xs font-medium text-muted-foreground">
        {rowLabel}
      </DropdownMenuLabel>
      <DropdownMenuSeparator className="mx-1 my-1" />
      {actions.map(({ label, onSelect, disabled, icon: Icon, separatorBefore }) => (
        <Fragment key={label}>
          {separatorBefore && <DropdownMenuSeparator className="mx-1 my-1.5" />}
          <DropdownMenuItem disabled={disabled} onSelect={onSelect}
            className="min-h-10 cursor-pointer gap-3 rounded-lg px-2.5 py-2 text-sm font-medium focus:bg-primary/10 focus:text-primary">
            {Icon && <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
            {label}
          </DropdownMenuItem>
        </Fragment>
      ))}
    </TableMenu>
  )
}
