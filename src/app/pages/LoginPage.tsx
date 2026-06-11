import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Scissors, ShieldAlert, CheckCircle2 } from "lucide-react";
import { toast } from "sonner"; // 🛡️ Importação do Toast

import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL, 
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

type Tab = "login" | "signup";
type Role = "cliente" | "barbeiro" | "adm";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("cliente");
  const [loading, setLoading] = useState(true); // Começa true para checar sessão

  // 🛡️ AUTO-REDIRECT: Checa se já tem alguém logado ao abrir a página
  useEffect(() => {
    async function checkSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: perfil } = await supabase.from("perfis").select("tipo").eq("id", session.user.id).single();
        if (perfil) {
          if (perfil.tipo === "adm") navigate("/admin/dashboard");
          else if (perfil.tipo === "barbeiro") navigate("/barbeiro/dashboard");
          else navigate("/cliente/dashboard");
          return;
        }
      }
      setLoading(false); // Libera a tela de login se não tiver sessão
    }
    checkSession();
  }, [navigate]);

  const calculatePasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass) return { score: 0, label: "", color: "transparent" };
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1; 
    if (/[0-9]/.test(pass)) score += 1; 
    if (/[^A-Za-z0-9]/.test(pass)) score += 1; 

    if (score <= 2) return { score, label: "Fraca", color: "#EF4444" }; 
    if (score === 3 || score === 4) return { score, label: "Média", color: "#F59E0B" }; 
    return { score, label: "Forte", color: "#10B981" }; 
  };

  const passStrength = calculatePasswordStrength(password);

  const isLoginValid = emailRegex.test(email) && password.length > 0;
  const isSignUpValid = name.trim().length > 0 && emailRegex.test(email) && passStrength.score >= 3 && password === confirmPassword;
  const isSubmitDisabled = loading || (tab === "login" ? !isLoginValid : !isSignUpValid);

  const handleLogin = async () => {
    if (!isLoginValid) return;
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;

      if (authData.user) {
        const { data: perfil, error: perfilError } = await supabase.from("perfis").select("tipo").eq("id", authData.user.id).single();
        if (perfilError) throw perfilError;

        toast.success("Bem-vindo de volta!"); // 🛡️ Toast
        if (perfil.tipo === "adm") navigate("/admin/dashboard");
        else if (perfil.tipo === "barbeiro") navigate("/barbeiro/dashboard");
        else navigate("/cliente/dashboard");
      }
    } catch (err: any) {
      toast.error("Credenciais inválidas ou e-mail não confirmado."); // 🛡️ Toast
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!isSignUpValid) return;
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
      if (authError) throw authError;

      if (authData.user) {
        const { error: perfilError } = await supabase.from("perfis").insert([
          { id: authData.user.id, nome: name, tipo: role, email: email },
        ]);
        if (perfilError) throw perfilError;

        toast.success(`Conta criada com sucesso! Faça o login.`); // 🛡️ Toast
        setName(""); setPassword(""); setConfirmPassword("");
        setTab("login");
      }
    } catch (err: any) {
      toast.error("Erro no cadastro: " + err.message); // 🛡️ Toast
    } finally {
      setLoading(false);
    }
  };

  if (loading && !email && !password) return null; // Tela em branco rápida durante o auto-redirect

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4" style={{ backgroundColor: "var(--background)", fontFamily: "var(--font-family)" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(16,185,129,0.08) 0%, transparent 70%)" }} />
      <div className="relative w-full max-w-sm mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ backgroundColor: "var(--card)", border: "1px solid rgba(16,185,129,0.3)" }}>
            <Scissors size={26} style={{ color: "var(--primary)" }} />
          </div>
          <h1 className="tracking-tight" style={{ color: "var(--foreground)", fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em" }}>BarberFlow</h1>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.875rem", marginTop: "0.25rem" }}>Seu estilo, no seu tempo</p>
        </div>

        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", boxShadow: "0 25px 50px rgba(0,0,0,0.4)" }}>
          <div className="flex" style={{ borderBottom: "1px solid var(--border)" }}>
            {(["login", "signup"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setTab(t); setPassword(""); setConfirmPassword(""); }}
                className="flex-1 py-4 transition-colors duration-200 cursor-pointer text-center"
                style={{
                  color: tab === t ? "var(--primary)" : "var(--muted-foreground)",
                  borderBottom: tab === t ? "2px solid var(--primary)" : "2px solid transparent",
                  backgroundColor: "transparent", fontSize: "0.9rem", fontWeight: tab === t ? 600 : 400,
                  marginBottom: "-1px", borderLeft: "none", borderRight: "none", borderTop: "none"
                }}
              >
                {t === "login" ? "Entrar" : "Cadastrar"}
              </button>
            ))}
          </div>

          <div className="p-6 flex flex-col gap-4">
            {email.length > 0 && !emailRegex.test(email) && (
              <div className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                <ShieldAlert size={14} style={{ color: "#EF4444" }} />
                <p style={{ color: "#EF4444", fontSize: "0.75rem", fontWeight: 500 }}>Formato de e-mail inválido</p>
              </div>
            )}

            {tab === "signup" && (
              <div className="flex flex-col gap-1.5">
                <label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", fontWeight: 500 }}>Nome completo</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className="w-full rounded-xl px-4 py-3 outline-none transition-all duration-200" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.9rem" }} />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", fontWeight: 500 }}>E-mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className="w-full rounded-xl px-4 py-3 outline-none transition-all duration-200" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: (email.length > 0 && !emailRegex.test(email)) ? "1px solid #EF4444" : "1px solid #2D3F55", fontSize: "0.9rem" }} />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-end">
                <label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", fontWeight: 500 }}>
                  Senha {tab === "signup" && <span style={{ opacity: 0.7 }}>(letras e números)</span>}
                </label>
                {tab === "signup" && password.length > 0 && (
                  <span style={{ color: passStrength.color, fontSize: "0.7rem", fontWeight: 700 }}>{passStrength.label}</span>
                )}
              </div>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl px-4 py-3 pr-12 outline-none transition-all duration-200" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.9rem" }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer" style={{ color: "var(--muted-foreground)", background: "none", border: "none" }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {tab === "signup" && password.length > 0 && (
                <div className="flex gap-1 h-1.5 mt-1">
                  <div className="flex-1 rounded-full transition-all duration-300" style={{ backgroundColor: passStrength.score >= 1 ? passStrength.color : "var(--border)" }} />
                  <div className="flex-1 rounded-full transition-all duration-300" style={{ backgroundColor: passStrength.score >= 3 ? passStrength.color : "var(--border)" }} />
                  <div className="flex-1 rounded-full transition-all duration-300" style={{ backgroundColor: passStrength.score >= 5 ? passStrength.color : "var(--border)" }} />
                </div>
              )}
            </div>

            {tab === "signup" && (
              <div className="flex flex-col gap-1.5 mt-2">
                <label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", fontWeight: 500 }}>Confirmar senha</label>
                <div className="relative">
                  <input type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl px-4 py-3 pr-12 outline-none transition-all duration-200" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: (confirmPassword.length > 0 && password !== confirmPassword) ? "1px solid #EF4444" : "1px solid var(--border)", fontSize: "0.9rem" }} />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer" style={{ color: "var(--muted-foreground)", background: "none", border: "none" }}>
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {confirmPassword.length > 0 && password === confirmPassword && (
                  <p className="flex items-center gap-1 mt-1" style={{ color: "#10B981", fontSize: "0.7rem", fontWeight: 600 }}>
                    <CheckCircle2 size={12} /> As senhas conferem
                  </p>
                )}
              </div>
            )}

            {tab === "signup" && (
              <div className="flex flex-col gap-1.5 mt-2">
                <label style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", fontWeight: 500 }}>Tipo de Perfil</label>
                <div className="relative">
                  <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="w-full rounded-xl px-4 py-3 pr-10 outline-none appearance-none cursor-pointer transition-all duration-200" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.9rem" }}>
                    <option value="cliente">Cliente</option>
                    <option value="barbeiro">Barbeiro</option>
                    <option value="adm">Administrador</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--muted-foreground)" }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={isSubmitDisabled}
              onClick={tab === "login" ? handleLogin : handleSignUp}
              className="w-full rounded-xl py-3.5 mt-3 transition-all duration-200 active:scale-[0.98]"
              style={{
                backgroundColor: "var(--primary)", color: "var(--primary-foreground)", border: "none", fontSize: "0.95rem", fontWeight: 600,
                boxShadow: isSubmitDisabled ? "none" : "0 4px 20px rgba(16,185,129,0.3)", opacity: isSubmitDisabled ? 0.5 : 1, cursor: isSubmitDisabled ? "not-allowed" : "pointer"
              }}
            >
              {loading ? "Processando..." : tab === "login" ? "Entrar" : "Criar conta"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}