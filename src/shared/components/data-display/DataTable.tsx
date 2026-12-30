import { Fragment, type ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'

export type DataColumn<T> = {
  label: string
  render: (row: T) => ReactNode
  align?: 'right'
  hideMobileLabel?: boolean
}

type Props<T> = {
  label: string
  columns: DataColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  selection?: {
    ids: string[]
    change: (ids: string[]) => void
    rowLabel: (row: T) => string
  }
  details?: (row: T) => ReactNode
  empty?: ReactNode
  footer?: ReactNode
}

const check = 'block size-4 cursor-pointer rounded border-input accent-primary'

export function DataTable<T>({ label, columns, rows, rowKey, onRowClick, selection, details, empty, footer }: Props<T>) {
  const selected = new Set(selection?.ids)
  const pageIds = rows.map(rowKey)
  const selectedCount = pageIds.filter((id) => selected.has(id)).length
  const all = selectedCount > 0 && selectedCount === rows.length
  const span = columns.length + (selection ? 1 : 0)

  return (
    <section className="@container/data min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <Table aria-label={label} className="block text-left text-[13px] @2xl/data:table">
        <TableHeader className="block bg-slate-100 @2xl/data:table-header-group">
          <TableRow className="flex items-center hover:bg-transparent @2xl/data:table-row">
            {selection && (
              <TableHead scope="col" className="flex w-11 items-center pl-4 @2xl/data:table-cell">
                <input type="checkbox" aria-label="Select all rows on this page" className={check} checked={all}
                  ref={(element) => { if (element) element.indeterminate = selectedCount > 0 && !all }}
                  disabled={!rows.length} onChange={() => selection.change(all ? [] : pageIds)} />
              </TableHead>
            )}
            {columns.map(({ label, align }, index) => (
              <TableHead key={label} scope="col" className={cn(
                'h-11 px-2 @4xl/data:px-3 text-[11px] font-semibold tracking-wider text-slate-600 uppercase first:pl-4 last:pr-4',
                index ? 'hidden @2xl/data:table-cell' : 'flex items-center @2xl/data:table-cell',
                align === 'right' && 'text-right',
              )}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="block @2xl/data:table-row-group">
          {rows.map((row) => {
            const id = rowKey(row)
            const checked = selected.has(id)
            const detail = details?.(row)
            return (
              <Fragment key={id}>
                <TableRow data-state={checked ? 'selected' : undefined}
                  onClick={onRowClick && ((event) => {
                    const target = event.target
                    if (event.defaultPrevented || !(target instanceof Element) || !event.currentTarget.contains(target)) return
                    if (target.closest('a, button, input, select, textarea, label, [role="button"], [contenteditable]')) return
                    if (window.getSelection()?.isCollapsed === false) return
                    onRowClick(row)
                  })}
                  className={cn('grid min-w-0 items-center py-2 hover:bg-slate-50 data-[state=selected]:bg-emerald-50 data-[state=selected]:shadow-[inset_3px_0_var(--vms-primary)] @2xl/data:table-row',
                    onRowClick && 'cursor-pointer', selection ? 'grid-cols-[2.75rem_minmax(0,1fr)]' : 'grid-cols-1', !!detail && 'bg-muted')}>
                  {selection && (
                    <TableCell className="pl-4">
                      <input type="checkbox" className={check} aria-label={'Select ' + selection.rowLabel(row)} checked={checked}
                        onChange={() => selection.change(checked ? selection.ids.filter((key) => key !== id) : [...selection.ids, id])} />
                    </TableCell>
                  )}
                  {columns.map((column, index) => (
                    <TableCell key={column.label} className={cn(
                      'flex min-w-0 flex-wrap items-center gap-2 px-2 @4xl/data:px-3 py-1.5 whitespace-normal [overflow-wrap:anywhere] first:pl-4 last:pr-4 @2xl/data:table-cell @2xl/data:py-3',
                      selection && 'col-start-2', index > 0 && 'justify-between', column.align === 'right' && 'justify-end text-right',
                    )}>
                      {index > 0 && !column.hideMobileLabel && <span className="text-xs text-muted-foreground @2xl/data:hidden">{column.label}</span>}
                      {column.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
                {detail && (
                  <TableRow className="block bg-muted/40 @2xl/data:table-row">
                    <TableCell colSpan={span} className="block p-3 whitespace-normal @2xl/data:table-cell">{detail}</TableCell>
                  </TableRow>
                )}
              </Fragment>
            )
          })}
        </TableBody>
      </Table>
      {!rows.length && <div role="status" className="p-8 text-center text-sm text-muted-foreground">{empty ?? 'No records found.'}</div>}
      {footer}
    </section>
  )
}
