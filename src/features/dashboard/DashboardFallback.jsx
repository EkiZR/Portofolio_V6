import { useLocation } from "react-router-dom"
import { Skeleton } from "../../shared/ui/LoadingScreen"
import ReportSkeleton from "./insights/ReportSkeleton"

export default function DashboardFallback() {
  const tab = useLocation().pathname.split("/")[2]
  return tab === "insights" ? <ReportSkeleton /> : <Skeleton admin kind={tab || "projects"} />
}
