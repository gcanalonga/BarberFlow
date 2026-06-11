import { useState } from "react";
import { Eye, EyeOff, Scissors } from "lucide-react";

type Tab = "login" | "signup";
type Role = "cliente" | "barbeiro" | "administrador";

export function LoginFrame() {
  const [tab, setTab] = useState<Tab>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("cliente");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div
      className="w-full h-full flex items-center justify-center p-5 overflow-y-auto"
      style={{ backgroundColor: "var(--background)", fontFamily: "var(--font-family)" }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(16,185,129,0.08) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full">
        {/* Logo / Header */}
        <div className="text-center mb-7">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3"
            style={{ backgroundColor: "var(--card)", border: "1px solid rgba(16,185,129,0.3)" }}
          >
            <Scissors size={22} style={{ color: "var(--primary)" }} />
          </div>
          <h1
            style={{
              color: "var(--foreground)",
              fontSize: "1.5rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            BarberFlow
          </h1>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", marginTop: "0.2rem" }}>
            Seu estilo, no seu tempo
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.35)",
          }}
        >
          {/* Tabs */}
          <div className="flex" style={{ borderBottom: "1px solid var(--border)" }}>
            {(["login", "signup"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="flex-1 py-3.5 transition-colors duration-200 cursor-pointer"
                style={{
                  color: tab === t ? "var(--primary)" : "var(--muted-foreground)",
                  borderBottom: tab === t ? "2px solid var(--primary)" : "2px solid transparent",
                  backgroundColor: "transparent",
                  fontSize: "0.875rem",
                  fontWeight: tab === t ? 600 : 400,
                  marginBottom: "-1px",
                  border: "none",
                  borderBottom: tab === t ? "2px solid var(--primary)" : "2px solid transparent",
                }}
              >
                {t === "login" ? "Entrar" : "Cadastrar"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3.5">
            {tab === "signup" && (
              <div className="flex flex-col gap-1">
                <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>
                  Nome completo
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full rounded-xl px-3.5 py-2.5 outline-none transition-all duration-200"
                  style={{
                    backgroundColor: "var(--secondary)",
                    color: "var(--foreground)",
                    border: "1px solid var(--border)",
                    fontSize: "0.875rem",
                  }}
                  onFocus={(e) => {
                    e.target.style.border = "1px solid var(--primary)";
                    e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.12)";
                  }}
                  onBlur={(e) => {
                    e.target.style.border = "1px solid var(--border)";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>
                E-mail
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full rounded-xl px-3.5 py-2.5 outline-none transition-all duration-200"
                style={{
                  backgroundColor: "var(--secondary)",
                  color: "var(--foreground)",
                  border: "1px solid var(--border)",
                  fontSize: "0.875rem",
                }}
                onFocus={(e) => {
                  e.target.style.border = "1px solid var(--primary)";
                  e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.12)";
                }}
                onBlur={(e) => {
                  e.target.style.border = "1px solid var(--border)";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>
                Senha {tab === "signup" && <span style={{ opacity: 0.7 }}>(mín. 6 caracteres)</span>}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl px-3.5 py-2.5 pr-10 outline-none transition-all duration-200"
                  style={{
                    backgroundColor: "var(--secondary)",
                    color: "var(--foreground)",
                    border: "1px solid var(--border)",
                    fontSize: "0.875rem",
                  }}
                  onFocus={(e) => {
                    e.target.style.border = "1px solid var(--primary)";
                    e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.12)";
                  }}
                  onBlur={(e) => {
                    e.target.style.border = "1px solid var(--border)";
                    e.target.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: "var(--muted-foreground)", background: "none", border: "none" }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {tab === "signup" && (
              <div className="flex flex-col gap-1">
                <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>
                  Confirmar senha
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl px-3.5 py-2.5 pr-10 outline-none transition-all duration-200"
                    style={{
                      backgroundColor: "var(--secondary)",
                      color: "var(--foreground)",
                      border: "1px solid var(--border)",
                      fontSize: "0.875rem",
                    }}
                    onFocus={(e) => {
                      e.target.style.border = "1px solid var(--primary)";
                      e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.12)";
                    }}
                    onBlur={(e) => {
                      e.target.style.border = "1px solid var(--border)";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ color: "var(--muted-foreground)", background: "none", border: "none" }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {/* Role Selector */}
            <div className="flex flex-col gap-1">
              <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>
                Tipo de Perfil
              </label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full rounded-xl px-3.5 py-2.5 pr-9 outline-none appearance-none cursor-pointer transition-all duration-200"
                  style={{
                    backgroundColor: "var(--secondary)",
                    color: "var(--foreground)",
                    border: "1px solid var(--border)",
                    fontSize: "0.875rem",
                  }}
                  onFocus={(e) => {
                    e.target.style.border = "1px solid var(--primary)";
                    e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.12)";
                  }}
                  onBlur={(e) => {
                    e.target.style.border = "1px solid var(--border)";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <option value="cliente">Cliente</option>
                  <option value="barbeiro">Barbeiro</option>
                  <option value="administrador">Administrador</option>
                </select>
                <div
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>

            {tab === "login" && (
              <div className="flex justify-end -mt-1">
                <button
                  type="button"
                  className="cursor-pointer"
                  style={{ background: "none", border: "none", color: "var(--primary)", fontSize: "0.75rem" }}
                >
                  Esqueceu a senha?
                </button>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl py-3 mt-0.5 cursor-pointer transition-all duration-200 active:scale-[0.98]"
              style={{
                backgroundColor: "var(--primary)",
                color: "var(--primary-foreground)",
                border: "none",
                fontSize: "0.9rem",
                fontWeight: 600,
                boxShadow: "0 4px 16px rgba(16,185,129,0.3)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#0EA572";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "var(--primary)";
              }}
            >
              {tab === "login" ? "Entrar" : "Criar conta"}
            </button>

            <p className="text-center" style={{ color: "var(--muted-foreground)", fontSize: "0.78rem" }}>
              {tab === "login" ? (
                <>
                  Ainda não tem conta?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("signup")}
                    className="cursor-pointer"
                    style={{ background: "none", border: "none", color: "var(--primary)", fontWeight: 500 }}
                  >
                    Cadastre-se aqui
                  </button>
                </>
              ) : (
                <>
                  Já tem uma conta?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("login")}
                    className="cursor-pointer"
                    style={{ background: "none", border: "none", color: "var(--primary)", fontWeight: 500 }}
                  >
                    Entrar aqui
                  </button>
                </>
              )}
            </p>
          </form>
        </div>

        <p className="text-center mt-4" style={{ color: "var(--muted-foreground)", fontSize: "0.7rem" }}>
          Ao continuar, você concorda com nossos{" "}
          <span style={{ color: "var(--primary)", cursor: "pointer" }}>Termos de Uso</span> e{" "}
          <span style={{ color: "var(--primary)", cursor: "pointer" }}>Política de Privacidade</span>.
        </p>
      </div>
    </div>
  );
}
