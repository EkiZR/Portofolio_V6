import PropTypes from "prop-types"
import LoadingScreen from "../../shared/ui/LoadingScreen"
import { Navigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { supabase } from "../../shared/supabase"

export default function ProtectedRoute({ children }) {
  const [allowed, setAllowed] = useState(null)

  useEffect(() => {
    const check = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return setAllowed(false)

      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

      setAllowed(profile?.role === "admin")
    }
    check()
  }, [])

  if (allowed === null) return <LoadingScreen page="dashboard" />
  if (!allowed) return <Navigate to="/login" />

  return children
}
ProtectedRoute.propTypes = { children: PropTypes.node.isRequired }
