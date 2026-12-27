import { lazy, Suspense } from "react"
import { useInView } from "react-intersection-observer"
import { Skeleton } from "../../shared/ui/LoadingScreen"

const Guestbook = lazy(() => import("../guestbook/Guestbook"))

export default function GuestbookSection() {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: "800px", fallbackInView: true })
  const placeholder = (
    <div className="min-h-[440px]">
      <Skeleton kind="notes" count={4} />
    </div>
  )
  return (
    <div id="Guestbook" ref={ref} style={{ scrollMarginTop: 76 }}>
      {inView ? (
        <Suspense fallback={placeholder}>
          <Guestbook />
        </Suspense>
      ) : (
        <div className="min-h-[440px]" />
      )}
    </div>
  )
}
