import { useEffect, useState } from 'react'
import {
  AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check,
  ChevronRight, Clock, Link2, LockKeyhole, PhoneCall, ReceiptText,
  Search, Share2, ShieldCheck, WalletCards,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { articles, getArticleBySlug, getRelatedArticles } from './data/articles'
import type { Article, ArticleCategory, Block } from './data/articles'

const CATEGORY_STYLE: Record<ArticleCategory, { tint: string; pill: string; icon: LucideIcon }> = {
  'Scams 101': { tint: 'bg-[#EDF6F3]', pill: 'bg-[#0D261F] text-white', icon: AlertTriangle },
  'Banking': { tint: 'bg-[#F4F2EC]', pill: 'bg-[#0F766E] text-white', icon: ReceiptText },
  'Links': { tint: 'bg-[#ECF4F7]', pill: 'bg-[#0D261F] text-white', icon: Link2 },
  'Jobs & Money': { tint: 'bg-[#F7F1EB]', pill: 'bg-[#9A5B06] text-white', icon: WalletCards },
  'Recovery': { tint: 'bg-[#EBF5EE]', pill: 'bg-[#146C43] text-white', icon: ShieldCheck },
}

const TOOL_LABELS: Record<string, string> = {
  message: 'Message Guard',
  screenshot: 'Screenshot Guard',
  link: 'Link Guard',
  call: 'Call Guard',
  payment: 'Payment Guard',
}

const CATEGORIES: ArticleCategory[] = ['Scams 101', 'Banking', 'Links', 'Jobs & Money', 'Recovery']

function ReadingProgressBar() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const update = () => {
      const el = document.documentElement
      const scrolled = el.scrollTop || document.body.scrollTop
      const total = el.scrollHeight - el.clientHeight
      setProgress(total > 0 ? Math.min(100, (scrolled / total) * 100) : 0)
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <div className="fixed inset-x-0 top-0 z-40 h-[3px] bg-transparent" aria-hidden="true">
      <div className="h-full bg-[#0F766E] transition-[width] duration-75" style={{ width: `${progress}%` }} />
    </div>
  )
}

function BlockRenderer({ block }: { block: Block }) {
  if (block.type === 'heading') {
    return <h2 className="mt-8 text-[22px] font-semibold leading-snug text-[#0D261F]">{block.text}</h2>
  }
  if (block.type === 'paragraph') {
    return <p className="mt-4 text-[15.5px] leading-[1.75] text-[#475953]">{block.text}</p>
  }
  if (block.type === 'list') {
    return (
      <ul className="mt-4 list-disc space-y-2 pl-5 text-[15.5px] leading-[1.7] text-[#475953]">
        {block.items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    )
  }
  if (block.type === 'callout') {
    const tone = block.variant === 'red-flag'
      ? 'border-[#F5C7C7] bg-[#FFF8F8] text-[#8E2626]'
      : block.variant === 'what-to-do'
        ? 'border-[#BCE5D0] bg-[#F3FAF7] text-[#146C43]'
        : 'border-[#CBE3DD] bg-[#E6F4F1]/70 text-[#0D261F]'
    const icon = block.variant === 'red-flag'
      ? <AlertTriangle size={16} />
      : block.variant === 'what-to-do'
        ? <ShieldCheck size={16} />
        : <LockKeyhole size={16} />
    return (
      <div className={`mt-6 rounded-[14px] border p-5 ${tone}`}>
        <div className="flex items-center gap-2 text-[14px] font-semibold">
          {icon}
          <span>{block.title}</span>
        </div>
        <p className="mt-2 text-[14px] leading-6 opacity-90">{block.text}</p>
      </div>
    )
  }
  return null
}

export interface ArticleViewProps {
  slug: string
  onBack: () => void
  onOpenTool: (tool: string) => void
}

export function ArticleView({ slug, onBack, onOpenTool }: ArticleViewProps) {
  const article = getArticleBySlug(slug)
  const related = getRelatedArticles(slug)
  const [pidginOpen, setPidginOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    const prevTitle = document.title
    document.title = article ? `${article.title} — SabiSafe` : 'Article Not Found — SabiSafe'
    return () => { document.title = prevTitle }
  }, [slug, article])

  const share = async () => {
    const url = `${window.location.href.split('#')[0]}#/learn/${slug}`
    if (navigator.share) {
      try {
        await navigator.share({ title: article?.title, url })
        return
      } catch { /* cancelled */ }
    }
    await navigator.clipboard?.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  if (!article) {
    return (
      <main className="mx-auto max-w-[780px] px-5 py-20 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-[14px] bg-[#E6F4F1] text-[#0F766E]">
          <ShieldCheck size={28} />
        </span>
        <h2 className="mt-4 text-[24px] font-semibold text-[#0D261F]">Article not found</h2>
        <p className="mt-2 text-[15px] text-[#475953]">The safety guide you are looking for doesn&apos;t exist or has been moved.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 rounded-[10px] bg-[#0F766E] px-5 py-2.5 text-[14px] font-medium text-white"
        >
          <ArrowLeft size={16} /> Back to Safety Centre
        </button>
      </main>
    )
  }

  const style = CATEGORY_STYLE[article.category]
  const CatIcon = style.icon

  return (
    <main className="bg-white pb-20 pt-8">
      <ReadingProgressBar />
      <article className="mx-auto max-w-[800px] px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#E4E6E1] bg-white px-4 py-2 text-[13px] font-medium text-[#0D261F] transition hover:border-[#0F766E] hover:bg-[#E6F4F1]"
          >
            <ArrowLeft size={15} className="text-[#0F766E]" /> Back to Safety Centre
          </button>
          <button
            type="button"
            onClick={() => void share()}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F6F5F1] px-4 py-2 text-[13px] font-medium text-[#0D261F] transition hover:bg-[#E6F4F1]"
          >
            {copied ? <><Check size={14} className="text-[#146C43]" /> Copied</> : <><Share2 size={14} className="text-[#0F766E]" /> Share</>}
          </button>
        </div>

        <header className="mt-8 border-b border-[#EFECE4] pb-7">
          <span className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1 font-mono text-[11px] font-medium ${style.pill}`}>
            <CatIcon size={12} /> {article.category}
          </span>
          <h1 className="mt-4 text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0D261F] sm:text-[38px]">
            {article.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[12px] text-[#768781]">
            <span className="inline-flex items-center gap-1"><Clock size={12} /> {article.readMinutes} min read</span>
            <span>{new Date(article.publishedAt).toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>

          <button
            type="button"
            onClick={() => setPidginOpen((value) => !value)}
            aria-expanded={pidginOpen}
            className="mt-5 inline-flex items-center gap-2 rounded-[10px] border border-[#CBE3DD] bg-[#E6F4F1]/70 px-4 py-2 text-[13px] font-medium text-[#0D261F] transition hover:bg-[#E6F4F1]"
          >
            <span>Short version in Pidgin</span>
            <ChevronRight size={15} className={`text-[#0F766E] transition ${pidginOpen ? 'rotate-90' : ''}`} />
          </button>

          {pidginOpen && (
            <div className="mt-3 rounded-[14px] border border-[#CBE3DD] bg-[#E6F4F1]/60 p-4 text-[14.5px] leading-6 text-[#0D261F]">
              {article.pidginSummary}
            </div>
          )}
        </header>

        <div className="pt-2">
          {article.body.map((block) => (
            <BlockRenderer
              key={block.type === 'list' ? `list-${block.items[0] ?? ''}` : `${block.type}-${block.text.slice(0, 40)}`}
              block={block}
            />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#CBE3DD] bg-[#E6F4F1] p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-[#0F766E] text-white">
              <ShieldCheck size={20} />
            </span>
            <div>
              <strong className="block text-[16px] font-semibold text-[#0D261F]">Try it yourself</strong>
              <p className="mt-0.5 text-[13.5px] text-[#475953]">
                Paste a real message, link, or receipt into SabiSafe and inspect the evidence in seconds.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenTool(article.relatedTool)}
            className="inline-flex items-center gap-2 rounded-[12px] bg-[#0D261F] px-5 py-3 text-[13.5px] font-medium text-white transition hover:bg-[#173D32]"
          >
            Open {TOOL_LABELS[article.relatedTool]} <ArrowRight size={15} />
          </button>
        </div>

        {related.length > 0 && (
          <section className="mt-12 border-t border-[#EFECE4] pt-8">
            <h3 className="text-[20px] font-semibold text-[#0D261F]">Read next</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {related.map((rel) => {
                const relStyle = CATEGORY_STYLE[rel.category]
                return (
                  <button
                    key={rel.slug}
                    type="button"
                    onClick={() => {
                      window.location.hash = `/learn/${rel.slug}`
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className="flex flex-col items-start rounded-[16px] border border-[#E4E6E1] bg-[#FAF9F6] p-5 text-left transition hover:border-[#0F766E] hover:bg-white"
                  >
                    <span className={`rounded-[7px] px-2.5 py-0.5 font-mono text-[10.5px] font-medium ${relStyle.pill}`}>
                      {rel.category}
                    </span>
                    <strong className="mt-3 text-[15.5px] font-semibold leading-snug text-[#0D261F]">{rel.title}</strong>
                    <span className="mt-2 inline-flex items-center gap-1 font-mono text-[11.5px] text-[#768781]">
                      <Clock size={12} /> {rel.readMinutes} min read
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        )}
      </article>
    </main>
  )
}

function ArticleCard({ article, onClick }: { article: Article; onClick: () => void }) {
  const style = CATEGORY_STYLE[article.category]
  const CatIcon = style.icon
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-[18px] border border-[#E4E6E1] bg-white text-left transition hover:border-[#0F766E]"
    >
      <div className={`flex h-[116px] w-full flex-col justify-between border-b border-[#EFECE4] p-5 ${style.tint}`}>
        <span className={`inline-flex w-fit items-center gap-1.5 rounded-[7px] px-2.5 py-1 font-mono text-[10.5px] font-medium ${style.pill}`}>
          <CatIcon size={11} /> {article.category}
        </span>
        <span className="self-end text-[#0F766E]/25 transition group-hover:text-[#0F766E]/55">
          <CatIcon size={30} strokeWidth={1.6} />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#768781]">
          <span>{new Date(article.publishedAt).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          <span>·</span>
          <span>{article.readMinutes} min read</span>
        </div>
        <h3 className="mt-2 text-[16.5px] font-semibold leading-snug text-[#0D261F] group-hover:text-[#0F766E]">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-[13px] leading-relaxed text-[#475953]">
          {article.excerpt}
        </p>
        <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#0F766E]">
          Read guide <ChevronRight size={14} />
        </span>
      </div>
    </button>
  )
}

export interface LearnSectionProps {
  onOpenTool?: (tool: string) => void
  onCheck?: () => void
  compact?: boolean
}

export function LearnSection({ onCheck, compact = false }: LearnSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ArticleCategory | null>(null)
  const [query, setQuery] = useState('')

  const openArticle = (slug: string) => {
    window.location.hash = `/learn/${slug}`
  }

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = articles.filter((article) => {
    const matchesCategory = !activeCategory || article.category === activeCategory
    const matchesQuery = !normalizedQuery
      || article.title.toLowerCase().includes(normalizedQuery)
      || article.excerpt.toLowerCase().includes(normalizedQuery)
      || article.category.toLowerCase().includes(normalizedQuery)
    return matchesCategory && matchesQuery
  })

  const [featured, ...rest] = filtered
  const popular = articles.slice(1, 5)

  const quickRules = [
    { icon: LockKeyhole, text: 'Never share your OTP, PIN, or password' },
    { icon: Link2, text: 'Verify the real domain before signing in' },
    { icon: ReceiptText, text: 'Screenshots are not credit alerts' },
    { icon: PhoneCall, text: 'Hang up on pressured calls; call back officially' },
  ]

  return (
    <section id="learn" className={compact ? 'space-y-6' : 'mx-auto max-w-6xl space-y-8 px-5 py-20 sm:px-8 lg:py-24'}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-full border border-[#DBE6DC] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#3D5649]">
            Safety Centre
          </span>
          <h2 className={`mt-4 font-semibold leading-[1.04] tracking-[-0.04em] text-[#102A21] ${compact ? 'text-[24px]' : 'text-[32px] sm:text-[42px]'}`}>
            Know the scam playbook.{' '}
            <span className="text-[#59776A]">Before it reaches you.</span>
          </h2>
        </div>
        {onCheck && (
          <button
            type="button"
            onClick={onCheck}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#CAD8CE] bg-white px-4 py-2 text-[13px] font-medium text-[#102A21] transition hover:border-[#0F766E] hover:bg-[#E7F1ED]"
          >
            Run a check <ArrowUpRight size={15} />
          </button>
        )}
      </div>

      {/* Category filters + search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
              !activeCategory
                ? 'bg-[#102A21] text-white'
                : 'border border-[#DCE4DC] bg-white text-[#52685D] hover:border-[#0F766E] hover:text-[#102A21]'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category === activeCategory ? null : category)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
                activeCategory === category
                  ? 'bg-[#102A21] text-white'
                  : 'border border-[#DCE4DC] bg-white text-[#52685D] hover:border-[#0F766E] hover:text-[#102A21]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex h-10 w-full items-center gap-2 rounded-full border border-[#DCE4DC] bg-white px-4 sm:w-[250px]">
          <Search size={15} className="text-[#7C8F84]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search guides…"
            aria-label="Search safety guides"
            className="w-full border-0 bg-transparent text-[13.5px] text-[#102A21] outline-none placeholder:text-[#7C8F84]"
          />
        </div>
      </div>

      {/* Featured + Popular split */}
      {featured && !normalizedQuery && !activeCategory && (
        <div className="grid gap-5 lg:grid-cols-12">
          <button
            type="button"
            onClick={() => openArticle(featured.slug)}
            className="group flex flex-col justify-between rounded-[20px] bg-[#0D261F] p-7 text-left text-white transition hover:bg-[#12332A] lg:col-span-8 lg:min-h-[320px]"
          >
            <span className="inline-flex w-fit rounded-[8px] bg-[#0F766E] px-3 py-1 font-mono text-[11px] font-medium text-white">
              FEATURED · {featured.category.toUpperCase()}
            </span>
            <div className="mt-10">
              <h3 className="text-[24px] font-semibold leading-snug tracking-[-0.02em] text-white sm:text-[30px]">
                {featured.title}
              </h3>
              <p className="mt-2.5 max-w-[540px] text-[14.5px] leading-relaxed text-[#B9D1CA]">
                {featured.excerpt}
              </p>
              <div className="mt-5 flex items-center justify-between font-mono text-[12px] text-[#7EE2CE]">
                <span>{featured.readMinutes} min read · English &amp; Pidgin</span>
                <span className="inline-flex items-center gap-1 font-sans text-[13px] font-medium text-white">
                  Read guide <ArrowUpRight size={15} />
                </span>
              </div>
            </div>
          </button>

          <aside className="rounded-[20px] border border-[#E4E6E1] bg-white p-6 lg:col-span-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F766E]">Popular guides</h3>
            <div className="mt-4 divide-y divide-[#EFECE4]">
              {popular.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => openArticle(item.slug)}
                  className="block w-full py-3.5 text-left first:pt-0 last:pb-0"
                >
                  <span className="font-mono text-[10.5px] text-[#768781]">
                    {item.category} · {item.readMinutes} min
                  </span>
                  <strong className="mt-0.5 block text-[14px] font-semibold leading-snug text-[#0D261F] hover:text-[#0F766E]">
                    {item.title}
                  </strong>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Article grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(activeCategory || normalizedQuery ? filtered : rest).map((article) => (
            <ArticleCard key={article.slug} article={article} onClick={() => openArticle(article.slug)} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-[18px] border border-[#E4E6E1] bg-white py-12 text-center">
          <BookOpen size={26} className="text-[#0F766E]" />
          <strong className="mt-3 text-[15.5px] font-semibold text-[#0D261F]">No guides match &ldquo;{query}&rdquo;</strong>
          <button
            type="button"
            onClick={() => { setQuery(''); setActiveCategory(null) }}
            className="mt-3 rounded-[9px] bg-[#E6F4F1] px-4 py-1.5 text-[13px] font-medium text-[#0F766E]"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Quick rules strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickRules.map((rule) => (
          <div key={rule.text} className="flex items-center gap-3 rounded-[14px] border border-[#E4E6E1] bg-white p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#E6F4F1] text-[#0F766E]">
              <rule.icon size={16} />
            </span>
            <span className="text-[13px] font-medium leading-snug text-[#0D261F]">{rule.text}</span>
          </div>
        ))}
      </div>

      {onCheck && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#E4E6E1] bg-white px-6 py-5">
          <div>
            <strong className="block text-[16px] font-semibold text-[#0D261F]">Preserve evidence before you report</strong>
            <p className="mt-0.5 text-[13.5px] text-[#475953]">
              Download or print the SabiSafe analysis, then contact your bank through its official app or helpline.
            </p>
          </div>
          <button
            type="button"
            onClick={onCheck}
            className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#0F766E] px-5 text-[13.5px] font-medium text-white transition hover:bg-[#0B5E58]"
          >
            Analyse evidence <ArrowUpRight size={15} />
          </button>
        </div>
      )}
    </section>
  )
}

export default LearnSection
