import { Outlet } from 'react-router-dom'
import { ConnectionStatus } from '@/shared/components/feedback/ConnectionStatus'

export function AuthLayout() {
  return (
    <main className="grid min-h-svh grid-cols-1 bg-background p-3 md:grid-cols-[42%_minmax(0,1fr)] md:p-4 lg:grid-cols-[48%_minmax(0,1fr)]">
      <aside
        aria-label="Visitor management"
        className="relative isolate flex h-36 min-h-0 flex-col justify-start overflow-hidden rounded-[1.1rem] bg-[linear-gradient(120deg,var(--deep),var(--forest))] p-5 text-white max-sm:px-4 md:sticky md:top-4 md:h-[calc(100svh-2rem)] md:min-h-[35rem] md:rounded-[1.6rem] md:bg-[url('/arrival.svg'),radial-gradient(ellipse_at_bottom_right,var(--accent),transparent_78%),linear-gradient(128deg,var(--deep),var(--forest))] md:bg-[length:100%_67%,auto,auto] md:bg-[position:bottom_center,center,center] md:bg-no-repeat md:p-8 lg:p-[clamp(2rem,4vw,5rem)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-2.5 bottom-0 -z-10 aspect-[800/660] w-[min(57%,13rem)] bg-[url('/arrival.svg')] bg-contain bg-center bg-no-repeat [mask-image:linear-gradient(90deg,transparent,black_26%)] md:hidden"
        />
        <div className="flex items-center gap-2 text-lg font-bold tracking-[-0.055em] md:gap-3 md:text-[1.65rem]">
          <img src="/vms.svg" width="40" height="40" alt="" className="size-7 md:size-10" />
          VMS
          <span className="ml-1 hidden border-l border-white/25 pl-4 text-xs font-medium tracking-[0.015em] text-(--mint) md:inline lg:text-[0.81rem]">
            Visitor Management
          </span>
        </div>
        <p className="mt-4 text-xl font-medium leading-[1.06] tracking-[-0.06em] max-sm:text-lg md:mt-[clamp(1rem,6svh,5rem)] md:text-[min(5.2vw,7.4svh,5.3rem)]">
          Every visit starts
          <br />
          with <em className="font-[italic_1.13em/1_Georgia,serif] not-italic font-normal italic tracking-[-0.055em] text-(--mint)">a welcome.</em>
        </p>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col px-2.5 pt-2 pb-8 md:px-7 md:pt-4 md:pb-16 lg:px-[clamp(1.5rem,4.2vw,5rem)]">
        <ConnectionStatus className="mb-3 self-end md:mb-4" />
        <div className="flex flex-1 flex-col justify-center">
          <Outlet />
        </div>
      </div>
    </main>
  )
}
