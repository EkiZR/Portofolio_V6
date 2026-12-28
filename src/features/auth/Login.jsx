import { useState } from "react"
import { supabase } from "../../shared/supabase"
import { useNavigate } from "react-router-dom"
import { Mail, Lock, ArrowRight, Fingerprint, Eye, EyeOff, CircleAlert } from "lucide-react"
import StandalonePage from "../../shared/ui/StandalonePage"
import "./Login.css"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setMessage("")
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage(error.code === "invalid_credentials" ? "Check your email and password and try again." : error.message)
        return
      }
      const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", data.user.id).single()
      if (profile?.role !== "admin") {
        await supabase.auth.signOut()
        setMessage(profileError ? "Unable to verify access. Please try again." : "This account doesn't have admin access.")
        return
      }
      navigate("/dashboard")
    } catch {
      setMessage("Unable to sign in. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <StandalonePage>
      <section className="login-panel" aria-labelledby="login-title">
        <header>
          <div className="login-emblem" aria-hidden="true">
            <Fingerprint size={33} strokeWidth={1.55} />
          </div>
          <h1 id="login-title">Welcome back</h1>
          <p>Sign in to manage your portfolio.</p>
        </header>
        <form onSubmit={handleLogin}>
          <div>
            <label htmlFor="login-email">Email address</label>
            <div className="login-field">
              <Mail size={18} aria-hidden="true" />
              <input
                id="login-email" type="email" name="email" autoComplete="username"
                placeholder="you@example.com" value={email}
                onChange={e => setEmail(e.target.value)} required
              />
            </div>
          </div>
          <div>
            <label htmlFor="login-password">Password</label>
            <div className="login-field">
              <Lock size={18} aria-hidden="true" />
              <input
                id="login-password" type={showPassword ? "text" : "password"}
                name="password" autoComplete="current-password"
                placeholder="••••••••" value={password}
                onChange={e => setPassword(e.target.value)} required
              />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(prev => !prev)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {message && <div role="alert"><CircleAlert size={17} aria-hidden="true" />{message}</div>}
          <button type="submit" disabled={loading} className="standalone-action standalone-primary">
            {loading ? <span role="status">Signing in…</span> : <>Sign in <ArrowRight size={18} aria-hidden="true" /></>}
          </button>
        </form>
      </section>
    </StandalonePage>
  )
}
