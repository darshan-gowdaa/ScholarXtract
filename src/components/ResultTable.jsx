import { useState, useEffect, useRef, useMemo } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { ExternalLink } from 'lucide-react'

const normalizeScholarLink = (rawLink) => {
  if (!rawLink) return ''
  let cleaned = rawLink.trim()

  cleaned = cleaned.replace(/https\/\/+/gi, 'https://').replace(/http\/\/+/gi, 'http://')

  const duplicatePattern = /(https?:\/\/scholar\.google\.com)(https?:\/\/)/i
  while (duplicatePattern.test(cleaned)) {
    cleaned = cleaned.replace(duplicatePattern, (_, __, second) => second)
  }

  if (cleaned.startsWith('//')) {
    cleaned = `https:${cleaned}`
  } else if (cleaned.startsWith('scholar.google.com')) {
    cleaned = `https://${cleaned}`
  } else if (cleaned.startsWith('/')) {
    cleaned = `https://scholar.google.com${cleaned}`
  }

  return cleaned
}

const ResultTable = ({ articles }) => {
  const [visibleCount, setVisibleCount] = useState(50)
  const scrollContainerRef = useRef(null)
  const ITEMS_PER_LOAD = 50

  useEffect(() => {
    setVisibleCount(50)
  }, [articles.length])

  const visibleArticles = useMemo(
    () => articles.slice(0, visibleCount),
    [articles, visibleCount]
  )

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container
      if (scrollHeight - scrollTop - clientHeight < 100 && visibleCount < articles.length) {
        setVisibleCount((prev) => Math.min(prev + ITEMS_PER_LOAD, articles.length))
      }
    }

    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [visibleCount, articles.length])

  if (!articles.length) {
    return (
      <div className="rounded-3xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-white/60">
        Upload a profile to see structured publications here.
      </div>
    )
  }

  return (
    <Motion.section
      className="rounded-[32px] border border-white/10 bg-white/5 p-4 sm:p-6 shadow-inner-card backdrop-blur-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">Preview</p>
          <h2 className="text-xl sm:text-2xl font-semibold text-white">Live publications board</h2>
        </div>
        <p className="text-xs sm:text-sm text-white/60">
          Showing {visibleCount} of {articles.length} row{articles.length === 1 ? '' : 's'}
        </p>
      </div>
      <div
        ref={scrollContainerRef}
        className="mt-4 sm:mt-6 max-h-[520px] overflow-x-auto rounded-2xl border border-white/10"
      >
        <table className="w-full min-w-max sm:min-w-[720px] table-auto border-collapse text-left text-xs sm:text-sm">
          <thead className="sticky top-0 z-10 bg-white/10 text-white/70 backdrop-blur-sm">
            <tr>
              <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium">Title</th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium">Authors</th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-center">Cited</th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-center">Year</th>
              <th className="px-2 sm:px-4 py-2 sm:py-3 font-medium">Links</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {visibleArticles.map((article) => (
                <Motion.tr
                  key={article.articleLink || `${article.title}-${article.year}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="border-b border-white/5 last:border-b-0"
                >
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-white max-w-xs sm:max-w-none truncate sm:truncate-none">{article.title}</td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-white/70 hidden sm:table-cell">{article.authors}</td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-center text-white">{article.citedBy}</td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-center text-white/80">{article.year || '—'}</td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3">
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-3">
                      {article.articleLink && (
                        <a
                          href={normalizeScholarLink(article.articleLink)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 sm:gap-1 text-xs text-accent-sky hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span className="hidden sm:inline">Article</span>
                          <span className="sm:hidden">Art</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {article.citedByLink && (
                        <a
                          href={normalizeScholarLink(article.citedByLink)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 sm:gap-1 text-xs text-accent-rose hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span className="hidden sm:inline">Citations</span>
                          <span className="sm:hidden">Cite</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </td>
                </Motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </Motion.section>
  )
}

export default ResultTable

