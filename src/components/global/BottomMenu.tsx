"use client"

import useMenuHidden from "@/hooks/useMenuHidden"
import useUnreadPosts from "@/hooks/useUnreadPosts"
import { triggerHaptic } from "@/lib/haptics"
import { clsx } from "clsx"
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  Home,
  Link2,
  type LucideIcon,
  MessageSquare,
  Package,
  Share,
  User,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { type ReactNode, useState } from "react"

const item =
  "relative flex min-w-0 flex-col items-center justify-center gap-[3px] text-[11px] leading-none transition-colors"
const icon = "h-[22px] w-[22px] shrink-0"

function Tab({
  href,
  label,
  Icon,
  current = false,
  dot = false,
}: {
  href: string
  label: string
  Icon: LucideIcon
  current?: boolean
  dot?: boolean
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={() => triggerHaptic("selection")}
      className={clsx(item, "font-medium", current ? "text-brand" : "text-ink")}
    >
      <Icon aria-hidden strokeWidth={1.8} className={icon} />
      {label}
      {dot && (
        <>
          <span
            aria-hidden
            className="absolute left-[calc(50%+6px)] top-[9px] h-2 w-2 rounded-full bg-brand"
          />
          <span className="sr-only">, new post</span>
        </>
      )}
    </Link>
  )
}

function Action({
  label,
  Icon,
  onClick,
  children,
}: {
  label: string
  Icon: LucideIcon
  onClick: () => void
  children?: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={() => {
        triggerHaptic("selection")
        onClick()
      }}
      className={clsx(item, "font-medium text-ink")}
    >
      <Icon aria-hidden strokeWidth={1.8} className={icon} />
      {children ?? label}
    </button>
  )
}

/**
 * Bottom navigation on phones. The browser gets the portfolio sections and
 * Start; the home-screen app, which has no browser toolbar, gets Back and
 * Share instead. CSS picks the list (`standalone:`), so the right one is in
 * the first paint with no hydration swap.
 */
export function BottomMenu() {
  const pathname = usePathname()
  const router = useRouter()
  const hidden = useMenuHidden()
  const unread = useUnreadPosts()
  const [copied, setCopied] = useState(false)

  const back = () => {
    if (window.history.length > 1) router.back()
    else router.push("/")
  }

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }
      }
    }
    await navigator.clipboard?.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const onPosts = pathname.startsWith("/posts")

  return (
    <nav
      aria-label="Menu"
      className={clsx(
        "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ease-out focus-within:translate-y-0 motion-reduce:transition-none md:hidden",
        hidden && "translate-y-full",
      )}
    >
      <div className="grid h-14 grid-cols-5 standalone:hidden">
        <Tab href="/#work" label="Work" Icon={Briefcase} />
        <Tab href="/#shipped" label="Shipped" Icon={Package} />
        <Tab
          href="/posts"
          label="Posts"
          Icon={MessageSquare}
          current={onPosts}
          dot={unread}
        />
        <Tab href="/#about" label="About" Icon={User} />
        <Link
          href="/start?from=menu"
          onClick={() => triggerHaptic("selection")}
          className={clsx(item, "bg-ink font-semibold text-paper")}
        >
          <ArrowRight aria-hidden strokeWidth={1.8} className={icon} />
          <span>
            Start<span className="sr-only"> a project</span>
          </span>
        </Link>
      </div>
      <div className="hidden h-14 grid-cols-5 standalone:grid">
        <Action label="Back" Icon={ChevronLeft} onClick={back} />
        <Tab href="/" label="Home" Icon={Home} current={pathname === "/"} />
        <Tab
          href="/posts"
          label="Posts"
          Icon={MessageSquare}
          current={onPosts}
          dot={unread}
        />
        <Tab
          href="/links"
          label="Links"
          Icon={Link2}
          current={pathname.startsWith("/links")}
        />
        <Action label="Share" Icon={Share} onClick={share}>
          <span aria-live="polite">{copied ? "Copied" : "Share"}</span>
        </Action>
      </div>
    </nav>
  )
}
