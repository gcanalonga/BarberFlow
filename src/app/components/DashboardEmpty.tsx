import { useState } from "react";
import { Pencil, Clock, LogOut, CheckCircle2, Scissors } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface Service {
  id: string;
  name: string;
  duration: string;
  price: string;
}

const SERVICES: Service[] = [
  { id: "corte", name: "Corte de Cabelo", duration: "30 min", price: "R$ 40,00" },
  { id: "barba", name: "Barba Completa", duration: "25 min", price: "R$ 25,00" },
  { id: "combo", name: "Combo Cabelo + Barba", duration: "50 min", price: "R$ 60,00" },
];

export function DashboardEmpty() {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const selected = SERVICES.find((s) => s.id === selectedService);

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
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-150 shrink-0"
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
            <DropdownMenuItem
              className="cursor-pointer gap-2"
              style={{ color: "var(--foreground)" }}
            >
              <Pencil size={14} />
              Editar Dados
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer gap-2"
              style={{ color: "var(--foreground)" }}
            >
              <Clock size={14} />
              Meus Últimos Cortes
            </DropdownMenuItem>
            <DropdownMenuSeparator style={{ backgroundColor: "var(--border)" }} />
            <DropdownMenuItem
              className="cursor-pointer gap-2"
              style={{ color: "#EF4444" }}
            >
              <LogOut size={14} />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="flex items-center gap-2 mb-4">
          <Scissors size={16} style={{ color: "var(--primary)" }} />
          <h3 style={{ color: "var(--foreground)", fontSize: "1rem", fontWeight: 600 }}>
            Agende seu horário
          </h3>
        </div>
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem", marginBottom: "1.25rem" }}>
          Escolha um serviço para começar
        </p>

        <div className="flex flex-col gap-3">
          {SERVICES.map((service) => {
            const isSelected = selectedService === service.id;
            return (
              <button
                key={service.id}
                onClick={() => setSelectedService(isSelected ? null : service.id)}
                className="w-full text-left rounded-2xl p-4 cursor-pointer transition-all duration-200"
                style={{
                  backgroundColor: isSelected ? "rgba(16,185,129,0.08)" : "var(--card)",
                  border: isSelected ? "1.5px solid #10B981" : "1.5px solid var(--border)",
                  boxShadow: isSelected ? "0 0 0 3px rgba(16,185,129,0.08)" : "none",
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p
                      style={{
                        color: "var(--foreground)",
                        fontSize: "0.9rem",
                        fontWeight: 600,
                        marginBottom: "4px",
                      }}
                    >
                      {service.name}
                    </p>
                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem" }}>
                      {service.duration}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      style={{
                        color: "#10B981",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                      }}
                    >
                      {service.price}
                    </span>
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center transition-all duration-200"
                      style={{
                        backgroundColor: isSelected ? "#10B981" : "transparent",
                        border: isSelected ? "none" : "2px solid var(--border)",
                      }}
                    >
                      {isSelected && <CheckCircle2 size={14} color="#fff" />}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sticky Footer */}
      <div
        className="shrink-0 px-5 py-4"
        style={{
          backgroundColor: "var(--card)",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <p
            style={{
              color: selected ? "var(--foreground)" : "var(--muted-foreground)",
              fontSize: "0.8rem",
              fontWeight: selected ? 500 : 400,
            }}
          >
            {selected ? `${selected.name} · ${selected.price}` : "Nenhum serviço selecionado"}
          </p>
        </div>
        <button
          disabled={!selected}
          className="w-full rounded-xl py-3 transition-all duration-200"
          style={{
            backgroundColor: selected ? "var(--primary)" : "var(--secondary)",
            color: selected ? "#fff" : "var(--muted-foreground)",
            border: "none",
            fontSize: "0.9rem",
            fontWeight: 600,
            cursor: selected ? "pointer" : "not-allowed",
            opacity: selected ? 1 : 0.5,
            boxShadow: selected ? "0 4px 16px rgba(16,185,129,0.3)" : "none",
          }}
        >
          Avançar →
        </button>
      </div>
    </div>
  );
}
