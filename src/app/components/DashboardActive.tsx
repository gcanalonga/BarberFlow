import { useState } from "react";
import { Pencil, Clock, LogOut, Calendar, Timer, Scissors } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";

export function DashboardActive() {
  const [cancelled, setCancelled] = useState(false);

  return (
    <div
      className="w-full h-full flex flex-col"
      style={{ backgroundColor: "var(--background)", fontFamily: "var(--font-family)" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 pt-10 pb-4 shrink-0"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginBottom: "2px" }}>
            Bem-vindo de volta
          </p>
          <h2 style={{ color: "var(--foreground)", fontSize: "1.2rem", fontWeight: 700, lineHeight: 1.2 }}>
            Olá, Marcos 👋
          </h2>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              style={{
                backgroundColor: "#10B981",
                border: "2px solid rgba(16,185,129,0.4)",
                color: "#fff",
                fontSize: "0.875rem",
                fontWeight: 700,
              }}
            >
              M
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", minWidth: "180px" }}
          >
            <DropdownMenuItem className="cursor-pointer gap-2" style={{ color: "var(--foreground)" }}>
              <Pencil size={14} /> Editar Dados
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer gap-2" style={{ color: "var(--foreground)" }}>
              <Clock size={14} /> Meus Últimos Cortes
            </DropdownMenuItem>
            <DropdownMenuSeparator style={{ backgroundColor: "var(--border)" }} />
            <DropdownMenuItem className="cursor-pointer gap-2" style={{ color: "#EF4444" }}>
              <LogOut size={14} /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-4">

        {/* Section label */}
        <div className="flex items-center gap-2">
          <Scissors size={15} style={{ color: "var(--primary)" }} />
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Próximo Corte
          </p>
        </div>

        {/* Appointment card */}
        {!cancelled ? (
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
            }}
          >
            {/* Green top accent bar */}
            <div style={{ height: "4px", background: "linear-gradient(90deg, #10B981, #34D399)" }} />

            <div className="p-5">
              {/* Title row */}
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <h2
                    style={{
                      color: "var(--foreground)",
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      lineHeight: 1.3,
                      marginBottom: "4px",
                    }}
                  >
                    Corte de Cabelo
                    <br />
                    <span style={{ color: "#10B981" }}>com Yuri</span>
                  </h2>
                </div>
                <Badge
                  className="shrink-0 mt-0.5"
                  style={{
                    backgroundColor: "rgba(16,185,129,0.15)",
                    color: "#10B981",
                    border: "1px solid rgba(16,185,129,0.3)",
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    padding: "3px 8px",
                    borderRadius: "6px",
                  }}
                >
                  ● Confirmado
                </Badge>
              </div>

              {/* Details */}
              <div className="flex flex-col gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "rgba(16,185,129,0.1)" }}
                  >
                    <Calendar size={15} style={{ color: "#10B981" }} />
                  </div>
                  <div>
                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.7rem" }}>Data e Hora</p>
                    <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 600 }}>
                      Hoje às 15:30
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "rgba(16,185,129,0.1)" }}
                  >
                    <Timer size={15} style={{ color: "#10B981" }} />
                  </div>
                  <div>
                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.7rem" }}>Duração estimada</p>
                    <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 600 }}>
                      ~30 minutos
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: "rgba(99,102,241,0.15)" }}
                  >
                    <span style={{ color: "#6366F1", fontSize: "0.75rem", fontWeight: 700 }}>Y</span>
                  </div>
                  <div>
                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.7rem" }}>Barbeiro</p>
                    <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 600 }}>
                      Yuri · Corte + Degradê
                    </p>
                  </div>
                </div>
              </div>

              <Separator style={{ backgroundColor: "var(--border)", marginBottom: "1.25rem" }} />

              {/* Price row */}
              <div className="flex items-center justify-between mb-5">
                <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>Total</p>
                <p style={{ color: "#10B981", fontSize: "1.1rem", fontWeight: 700 }}>R$ 40,00</p>
              </div>

              {/* Cancel */}
              <button
                onClick={() => setCancelled(true)}
                className="w-full rounded-xl py-2.5 cursor-pointer transition-all duration-200"
                style={{
                  backgroundColor: "transparent",
                  color: "#EF4444",
                  border: "1px solid rgba(239,68,68,0.25)",
                  fontSize: "0.82rem",
                  fontWeight: 500,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(239,68,68,0.06)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                }}
              >
                Cancelar Agendamento
              </button>
            </div>
          </div>
        ) : (
          /* Cancelled state */
          <div
            className="rounded-2xl p-5 flex flex-col items-center text-center gap-3"
            style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "rgba(239,68,68,0.1)" }}
            >
              <span style={{ color: "#EF4444", fontSize: "1.25rem" }}>✕</span>
            </div>
            <div>
              <p style={{ color: "var(--foreground)", fontSize: "0.9rem", fontWeight: 600 }}>
                Agendamento cancelado
              </p>
              <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", marginTop: "4px" }}>
                Seu horário foi liberado com sucesso
              </p>
            </div>
            <button
              onClick={() => setCancelled(false)}
              className="mt-1 rounded-xl px-5 py-2 cursor-pointer"
              style={{
                backgroundColor: "var(--primary)",
                color: "#fff",
                border: "none",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              Fazer novo agendamento
            </button>
          </div>
        )}

        {/* Quick actions */}
        {!cancelled && (
          <div
            className="rounded-2xl p-4"
            style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p style={{ color: "var(--muted-foreground)", fontSize: "0.72rem", fontWeight: 500, marginBottom: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Histórico recente
            </p>
            {[
              { service: "Corte de Cabelo", date: "02 Jun", price: "R$ 40,00" },
              { service: "Barba Completa", date: "18 Mai", price: "R$ 25,00" },
            ].map((item, i) => (
              <div key={i}>
                {i > 0 && <Separator style={{ backgroundColor: "var(--border)", margin: "10px 0" }} />}
                <div className="flex items-center justify-between">
                  <div>
                    <p style={{ color: "var(--foreground)", fontSize: "0.82rem", fontWeight: 500 }}>{item.service}</p>
                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.7rem" }}>{item.date}</p>
                  </div>
                  <span style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>{item.price}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
