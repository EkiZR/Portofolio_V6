import "./Insights.css"
export default function ReportSkeleton() {
  return (
    <div className="report-skeleton" role="status">
      <span className="sr-only">Loading insights</span>
      <section aria-hidden="true">
        <div className="ghost-period" />
        <div className="totals">
          {["Page views", "Project views", "Views today"].map((title) => (
            <div key={title}>
              {title}
              <i />
            </div>
          ))}
        </div>
        <div className="ghost-graph">
          {[32, 46, 41, 58, 72, 52, 64, 85, 69, 57, 76, 92, 80, 62, 75, 84].map((height, i) => (
            <i key={i} style={{ height: height + "%" }} />
          ))}
        </div>
        <div className="ghost-line" />
        <div className="ghost-line" />
      </section>
      <div className="report-halves" aria-hidden="true">
        {["Top projects", "Recent activity"].map((title) => (
          <section key={title}>
            <h2>{title}</h2>
            {[0, 1, 2].map((n) => (
              <div key={n} className="ghost-item">
                <i />
                <b />
                <i />
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
