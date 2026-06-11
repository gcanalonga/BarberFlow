import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  CheckCircle2, XCircle, TrendingUp,
  Pencil, LogOut, Calendar, Phone, Mail, AlertCircle
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Separator } from "../components/ui/separator";
import { format } from "date-fns";
import { toast } from "sonner"; // 🛡️ Importação do Toast adicionada

// 🔌 CONEXÃO SUPABASE
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL, 
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

type AppointmentStatus = "pending" | "done" | "no_show";

interface Appointment {
  id: string;
  time: string;
  client: string;
  clientEmail: string;
  clientPhone: string;
  services: string[];
  totalPrice: number;
  status: AppointmentStatus;
}

function formatBRL(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function BarberDashboardPage() {
  const navigate = useNavigate();

  // Estados de Sessão e Configuração
  const [userId, setUserId] = useState<string | null>(null);
  const [barberName, setBarberName] = useState("Barbeiro");
  const [commissionPct, setCommissionPct] = useState(60); 

  // Estados de Dados da Agenda
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingAgenda, setLoadingAgenda] = useState(true);

  // 1. Carrega o Perfil (Roda apenas 1x ao abrir)
  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/login");
          return;
        }
        setUserId(user.id);
        
        const { data: perfil } = await supabase
          .from("perfis")
          .select("nome, porcentagem_comissao, tipo") // 🛡️ 'tipo' adicionado
          .eq("id", user.id)
          .single();
          
        // 🛡️ TRAVA DE SEGURANÇA: Garante que apenas barbeiros acessem esta tela
        if (!perfil || perfil.tipo !== "barbeiro") {
          if (perfil?.tipo === "adm") navigate("/admin/dashboard");
          else if (perfil?.tipo === "cliente") navigate("/cliente/dashboard");
          else navigate("/login");
          return; 
        }

        if (perfil) {
          setBarberName(perfil.nome);
          setCommissionPct(perfil.porcentagem_comissao ?? 60);
        }
      } catch (error) {
        console.error("Erro ao carregar perfil do barbeiro:", error);
      } finally {
        setLoadingProfile(false);
      }
    }
    loadProfile();
  }, [navigate]);

  // 2. Carrega a Agenda (Roda sempre que a Data Selecionada ou o ID mudar)
  useEffect(() => {
    async function loadAgenda() {
      if (!userId) return;
      setLoadingAgenda(true);
      try {
        const { data: agendamentosDb } = await supabase
          .from("agendamentos")
          .select(`
            id, horario, status, valor_total,
            cliente:cliente_id ( nome, email, telefone ),
            itens:agendamento_itens (
              servico:servico_id ( nome )
            )
          `)
          .eq("barbeiro_id", userId)
          .eq("data_agendamento", selectedDate);

        if (agendamentosDb) {
          const mapped: Appointment[] = agendamentosDb.map((a: any) => ({
            id: a.id,
            time: a.horario.slice(0, 5),
            client: a.cliente?.nome || "Cliente",
            clientEmail: a.cliente?.email || "",
            clientPhone: a.cliente?.telefone || "",
            services: a.itens?.map((i: any) => i.servico?.nome).filter(Boolean) || [],
            totalPrice: Number(a.valor_total),
            status: a.status === "cancelled" ? "no_show" : a.status 
          }));
          
          mapped.sort((x, y) => x.time.localeCompare(y.time));
          setAppointments(mapped);
        }
      } catch (error) {
        console.error("Erro ao carregar agenda:", error);
      } finally {
        setLoadingAgenda(false);
      }
    }
    loadAgenda();
  }, [userId, selectedDate]);

  // ATUALIZAR STATUS DO ATENDIMENTO
  const handleUpdateStatus = async (id: string, newStatus: AppointmentStatus) => {
    try {
      const { error } = await supabase
        .from("agendamentos")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) throw error;
      
      toast.success("Status do agendamento atualizado!"); // 🛡️ Substituído por Toast

      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
      );
    } catch (err: any) {
      toast.error("Erro ao atualizar status: " + err.message); // 🛡️ Substituído por Toast
    }
  };

  // Cálculos Financeiros Dinâmicos
  const commissionMultiplier = commissionPct / 100;
  const doneAppts  = appointments.filter((a) => a.status === "done");
  const grossToday = doneAppts.reduce((s, a) => s + a.totalPrice, 0);
  const netToday   = grossToday * commissionMultiplier;
  
  const pending    = appointments.filter((a) => a.status === "pending");
  const noShow     = appointments.filter((a) => a.status === "no_show");

  const STATUS_STYLES: Record<AppointmentStatus, { label: string; bg: string; color: string; border: string }> = {
    pending:  { label: "Aguardando",  bg: "rgba(245,158,11,0.1)",  color: "#F59E0B", border: "rgba(245,158,11,0.25)" },
    done:     { label: "Concluído",   bg: "rgba(16,185,129,0.1)",  color: "#10B981", border: "rgba(16,185,129,0.25)" },
    no_show:  { label: "Faltou",      bg: "rgba(239,68,68,0.1)",   color: "#EF4444", border: "rgba(239,68,68,0.25)" },
  };

  const isTodaySelected = selectedDate === format(new Date(), "yyyy-MM-dd");

  if (loadingProfile) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}>
        <p className="text-sm font-medium">Carregando sua agenda...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen max-w-lg mx-auto flex flex-col"
      style={{ backgroundColor: "var(--background)", fontFamily: "var(--font-family)" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 pt-12 pb-4 shrink-0"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginBottom: "2px" }}>
            Painel do Barbeiro
          </p>
          <h1 style={{ color: "var(--foreground)", fontSize: "1.3rem", fontWeight: 700, lineHeight: 1.2 }}>
            Olá, {barberName}
          </h1>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              style={{
                backgroundColor: "#6366F1",
                border: "2px solid rgba(99,102,241,0.35)",
                color: "#fff",
                fontSize: "0.875rem",
                fontWeight: 700,
              }}
            >
              {barberName[0]?.toUpperCase()}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", minWidth: "185px", boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>
            <DropdownMenuItem className="cursor-pointer gap-2.5" style={{ color: "var(--foreground)" }} onClick={() => navigate("/perfil", { state: { section: "editar" } })}>
              <Pencil size={14} /> Meu Perfil
            </DropdownMenuItem>
            <DropdownMenuSeparator style={{ backgroundColor: "var(--border)" }} />
            <DropdownMenuItem className="cursor-pointer gap-2.5" style={{ color: "#EF4444" }} onClick={async () => { await supabase.auth.signOut(); navigate("/login"); }}>
              <LogOut size={14} /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">
        
        {/* Earnings card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0F4C35 0%, #0D3B2A 100%)", border: "1px solid rgba(16,185,129,0.3)", boxShadow: "0 8px 30px rgba(0,0,0,0.3)" }}
        >
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(16,185,129,0.2)" }}>
                  <TrendingUp size={15} style={{ color: "#10B981" }} />
                </div>
                <p style={{ color: "#6EE7B7", fontSize: "0.8rem", fontWeight: 600 }}>
                  {isTodaySelected ? "Seu Lucro de Hoje" : "Lucro do Dia Selecionado"}
                </p>
              </div>
              <span style={{ color: "rgba(110,231,183,0.6)", fontSize: "0.7rem" }}>Comissão: {commissionPct}%</span>
            </div>
            <p style={{ color: "#fff", fontSize: "2.25rem", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: "8px" }}>
              {formatBRL(netToday)}
            </p>
            <p style={{ color: "rgba(110,231,183,0.7)", fontSize: "0.75rem" }}>
              Bruto: {formatBRL(grossToday)} · {doneAppts.length} atendimento{doneAppts.length !== 1 ? "s" : ""} concluído{doneAppts.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="grid grid-cols-3" style={{ borderTop: "1px solid rgba(16,185,129,0.2)" }}>
            {[
              { label: "Pendentes",  value: pending.length,  color: "#F59E0B" },
              { label: "Concluídos", value: doneAppts.length, color: "#10B981" },
              { label: "Faltas",     value: noShow.length,   color: "#EF4444" },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center py-3" style={{ borderRight: i < 2 ? "1px solid rgba(16,185,129,0.15)" : "none" }}>
                <p style={{ color: stat.color, fontSize: "1.2rem", fontWeight: 700 }}>{stat.value}</p>
                <p style={{ color: "rgba(110,231,183,0.6)", fontSize: "0.65rem" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Schedule Selector & List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar size={15} style={{ color: "var(--primary)" }} />
              <h2 style={{ color: "var(--foreground)", fontSize: "0.9rem", fontWeight: 700 }}>
                {isTodaySelected ? "Agenda de Hoje" : "Agenda do Dia"}
              </h2>
              <span className="ml-1 px-2 py-0.5 rounded-full" style={{ backgroundColor: "rgba(16,185,129,0.12)", color: "#10B981", fontSize: "0.65rem", fontWeight: 700 }}>
                {appointments.length}
              </span>
            </div>
            {/* Seletor de Data */}
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg px-2.5 py-1.5 outline-none cursor-pointer transition-all"
              style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.75rem", fontWeight: 500, colorScheme: "dark" }}
            />
          </div>

          {loadingAgenda ? (
            <div className="py-10 flex justify-center">
              <p className="text-muted-foreground text-xs">Buscando horários...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {appointments.map((apt) => {
                const s = STATUS_STYLES[apt.status];
                const isPending = apt.status === "pending";

                return (
                  <div key={apt.id} className="rounded-2xl p-4" style={{ backgroundColor: "var(--card)", border: `1.5px solid ${isPending ? "var(--border)" : s.border}`, opacity: apt.status === "no_show" ? 0.55 : 1 }}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span style={{ color: "var(--primary)", fontSize: "0.8rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                            {apt.time}
                          </span>
                          <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: s.bg, color: s.color, fontSize: "0.65rem", fontWeight: 600, border: `1px solid ${s.border}` }}>
                            {s.label}
                          </span>
                        </div>
                        
                        {/* Nome e Contatos do Cliente */}
                        <div className="mt-1.5 mb-2.5">
                          <p style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 600 }}>
                            {apt.client}
                          </p>
                          {(apt.clientPhone || apt.clientEmail) && (
                            <div className="flex flex-col gap-1 mt-1">
                              {apt.clientPhone && (
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                  <Phone size={11} /> <span style={{ fontSize: "0.75rem" }}>{apt.clientPhone}</span>
                                </div>
                              )}
                              {apt.clientEmail && (
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                  <Mail size={11} /> <span style={{ fontSize: "0.75rem" }}>{apt.clientEmail}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <p style={{ color: "#10B981", fontSize: "0.9rem", fontWeight: 700, flexShrink: 0 }}>
                        {formatBRL(apt.totalPrice)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {apt.services.map((svc) => (
                        <span key={svc} className="px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--secondary)", color: "var(--muted-foreground)", fontSize: "0.7rem" }}>
                          {svc}
                        </span>
                      ))}
                    </div>

                    {/* Botões de Ação */}
                    {isPending && (
                      <div className="flex gap-2" style={{ borderTop: "1px solid var(--border)", paddingTop: "12px" }}>
                        <button onClick={() => handleUpdateStatus(apt.id, "done")} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl cursor-pointer hover:opacity-80 transition-all" style={{ backgroundColor: "rgba(16,185,129,0.12)", color: "#10B981", border: "1px solid rgba(16,185,129,0.25)", fontSize: "0.75rem", fontWeight: 600 }}>
                          <CheckCircle2 size={14} /> Concluir
                        </button>
                        <button onClick={() => handleUpdateStatus(apt.id, "no_show")} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl cursor-pointer hover:opacity-80 transition-all" style={{ backgroundColor: "rgba(239,68,68,0.08)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.2)", fontSize: "0.75rem", fontWeight: 600 }}>
                          <AlertCircle size={14} /> Falta
                        </button>
                      </div>
                    )}

                    {/* Selo de Concluído */}
                    {apt.status === "done" && (
                      <div className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl mt-2" style={{ backgroundColor: "rgba(16,185,129,0.08)" }}>
                        <CheckCircle2 size={13} style={{ color: "#10B981" }} />
                        <span style={{ color: "#10B981", fontSize: "0.75rem", fontWeight: 500 }}>
                          Concluído (+{formatBRL(apt.totalPrice * commissionMultiplier)} para você)
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {appointments.length === 0 && (
                <div className="text-center py-10 rounded-2xl border border-border" style={{ backgroundColor: "var(--card)" }}>
                  <p style={{ color: "var(--foreground)", fontSize: "0.85rem", fontWeight: 600 }}>Sem compromissos</p>
                  <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginTop: "4px" }}>
                    Nenhum agendamento para este dia.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}