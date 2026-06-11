import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  BarChart2, Users, Scissors, Settings, LogOut,
  TrendingUp, DollarSign, Trash2, Plus, Calendar as CalendarIcon,
  X, CheckCircle2, AlertCircle, UserPlus, ChevronRight,
  ClipboardList, XCircle
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from "../components/ui/sidebar";
import { Separator } from "../components/ui/separator";
import { format } from "date-fns";
import { toast } from "sonner";

// 🔌 CONEXÃO SUPABASE
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL, 
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

type Tab = "agendamentos" | "faturamento" | "produtividade" | "barbeiros" | "servicos" | "clientes";
type Period = "hoje" | "semanal" | "mensal" | "customizado";

const DAYS_OF_WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const NAV_ITEMS = [ 
  { key: "agendamentos" as const,  label: "Agendamentos",  icon: <ClipboardList size={17} /> },
  { key: "faturamento" as const,   label: "Faturamento",   icon: <DollarSign size={17} /> },
  { key: "produtividade" as const, label: "Produtividade", icon: <BarChart2 size={17} /> },
  { key: "barbeiros" as const,     label: "Barbeiros",     icon: <Scissors size={17} /> },
  { key: "servicos" as const,      label: "Serviços",      icon: <Settings size={17} /> },
  { key: "clientes" as const,      label: "Clientes",      icon: <Users size={17} /> },
];

function formatBRL(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// 🛡️ Filtro Global de Agendamentos (Compartilhado entre Faturamento e Produtividade)
function filterAppointmentsByPeriod(appts: any[], period: Period, start: string, end: string) {
  return appts.filter(a => {
    if (a.status !== "done" && a.status !== "pending") return false;
    const dateStr = a.data_agendamento;
    const todayStr = format(new Date(), "yyyy-MM-dd");

    if (period === "hoje") return dateStr === todayStr;
    if (period === "semanal") {
      const diff = (new Date(todayStr).getTime() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 7;
    }
    if (period === "mensal") return dateStr.slice(0, 7) === todayStr.slice(0, 7);
    if (period === "customizado" && start && end) return dateStr >= start && dateStr <= end;
    return true;
  });
}

/* ─── COMPONENTES AUXILIARES ────────────────────────────────────────────── */

interface PeriodFilterProps {
  value: Period;
  onChange: (v: Period) => void;
  dateStart: string;
  dateEnd: string;
  onDateStartChange: (v: string) => void;
  onDateEndChange: (v: string) => void;
}

function PeriodFilter({ value, onChange, dateStart, dateEnd, onDateStartChange, onDateEndChange }: PeriodFilterProps) {
  const [showPicker, setShowPicker] = useState(false);
  const presets: { key: Period; label: string }[] = [
    { key: "hoje",    label: "Hoje" },
    { key: "semanal", label: "Semanal" },
    { key: "mensal",  label: "Mensal" },
  ];
  const isCustom = value === "customizado";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1.5 flex-wrap items-center">
        {presets.map((o) => (
          <button
            key={o.key}
            onClick={() => { onChange(o.key); setShowPicker(false); }}
            className="px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-150 text-sm"
            style={{
              backgroundColor: value === o.key ? "var(--primary)" : "var(--secondary)",
              color: value === o.key ? "#fff" : "var(--muted-foreground)",
              border: "none",
              fontWeight: value === o.key ? 600 : 400,
            }}
          >
            {o.label}
          </button>
        ))}
        <button
          onClick={() => { onChange("customizado"); setShowPicker((p) => !p); }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-150 text-sm"
          style={{
            backgroundColor: isCustom ? "var(--primary)" : "var(--secondary)",
            color: isCustom ? "#fff" : "var(--muted-foreground)",
            border: isCustom ? "none" : "1px solid var(--border)",
            fontWeight: isCustom ? 600 : 400,
          }}
        >
          <CalendarIcon size={13} />
          Período
        </button>
        {isCustom && dateStart && dateEnd && (
          <span style={{ color: "var(--muted-foreground)", fontSize: "0.75rem" }}>
            {dateStart} → {dateEnd}
          </span>
        )}
      </div>

      {showPicker && (
        <div className="rounded-2xl p-4 flex flex-col gap-3 w-fit" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>
          <div className="flex items-center justify-between gap-8">
            <p style={{ color: "var(--foreground)", fontSize: "0.82rem", fontWeight: 600 }}>Selecionar período</p>
            <button onClick={() => setShowPicker(false)} style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}><X size={14} /></button>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col gap-1">
              <label style={{ color: "var(--muted-foreground)", fontSize: "0.72rem" }}>Data início</label>
              <input type="date" value={dateStart} onChange={(e) => onDateStartChange(e.target.value)} className="rounded-xl px-3 py-2 outline-none" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.82rem", colorScheme: "dark" }} />
            </div>
            <div className="flex flex-col gap-1">
              <label style={{ color: "var(--muted-foreground)", fontSize: "0.72rem" }}>Data fim</label>
              <input type="date" value={dateEnd} onChange={(e) => onDateEndChange(e.target.value)} className="rounded-xl px-3 py-2 outline-none" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.82rem", colorScheme: "dark" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, sub, icon, accent }: { label: string; value: string; sub?: string; icon: React.ReactNode; accent?: string; }) {
  return (
    <div className="rounded-2xl p-5 flex flex-col gap-3" style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between">
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", fontWeight: 500 }}>{label}</p>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: accent ? `${accent}20` : "rgba(16,185,129,0.12)" }}>{icon}</div>
      </div>
      <div>
        <p style={{ color: "var(--foreground)", fontSize: "1.6rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>{value}</p>
        {sub && <p style={{ color: "var(--muted-foreground)", fontSize: "0.72rem", marginTop: "4px" }}>{sub}</p>}
      </div>
    </div>
  );
}

/* ─── COMPONENTES DAS ABAS ISOLADAS (Impede perda de Foco) ──────────────── */

function TabAgendamentos({ dbAppointments, setDbAppointments, dbBarbers }: any) {
  const [agendamentosBarber, setAgendamentosBarber] = useState("todos");
  const [agendamentosStatus, setAgendamentosStatus] = useState("todos");

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase.from("agendamentos").update({ status: newStatus }).eq("id", id);
      if (error) throw error;
      setDbAppointments((prev: any) => prev.map((a: any) => a.id === id ? { ...a, status: newStatus } : a));
      toast.success("Status do agendamento atualizado!");
    } catch (err: any) {
      toast.error("Erro ao atualizar status: " + err.message);
    }
  };

  const filteredAppts = dbAppointments.filter((a: any) => {
    if (agendamentosBarber !== "todos" && a.barbeiro_id !== agendamentosBarber) return false;
    if (agendamentosStatus !== "todos" && a.status !== agendamentosStatus) return false;
    return true;
  }).sort((x: any, y: any) => {
    const dateDiff = new Date(y.data_agendamento).getTime() - new Date(x.data_agendamento).getTime();
    if (dateDiff !== 0) return dateDiff;
    return (y.horario || "").localeCompare(x.horario || "");
  });

  const STATUS_STYLES: Record<string, { label: string; bg: string; color: string; border: string }> = {
    pending:   { label: "Aguardando",  bg: "rgba(245,158,11,0.1)",  color: "#F59E0B", border: "rgba(245,158,11,0.25)" },
    done:      { label: "Concluído",   bg: "rgba(16,185,129,0.1)",  color: "#10B981", border: "rgba(16,185,129,0.25)" },
    no_show:   { label: "Faltou",      bg: "rgba(245,158,11,0.1)",  color: "#F59E0B", border: "rgba(245,158,11,0.2)" },
    cancelled: { label: "Cancelado",   bg: "rgba(239,68,68,0.08)",  color: "#EF4444", border: "rgba(239,68,68,0.2)" },
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 style={{ color: "var(--foreground)", fontSize: "1.1rem", fontWeight: 700, marginBottom: "4px" }}>Agendamentos Globais</h2>
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>Gerencie e visualize todo o histórico e a agenda da barbearia.</p>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        <select value={agendamentosBarber} onChange={(e) => setAgendamentosBarber(e.target.value)} className="rounded-lg pl-3 pr-8 py-1.5 outline-none bg-secondary text-foreground border border-border text-sm cursor-pointer">
          <option value="todos">Todos os Barbeiros</option>
          {dbBarbers.map((b: any) => <option key={b.id} value={b.id}>{b.nome}</option>)}
        </select>
        <select value={agendamentosStatus} onChange={(e) => setAgendamentosStatus(e.target.value)} className="rounded-lg pl-3 pr-8 py-1.5 outline-none bg-secondary text-foreground border border-border text-sm cursor-pointer">
          <option value="todos">Todos os Status</option>
          <option value="pending">Aguardando</option>
          <option value="done">Concluídos</option>
          <option value="no_show">Faltas</option>
          <option value="cancelled">Cancelados</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredAppts.map((apt: any) => {
          const s = STATUS_STYLES[apt.status] || STATUS_STYLES.pending;
          const isPending = apt.status === "pending";
          
          const dateObj = new Date(`${apt.data_agendamento}T00:00:00`);
          const dataFormatada = format(dateObj, "dd/MM/yyyy");
          
          const servicosNomes = apt.itens?.map((i: any) => i.servico?.nome).filter(Boolean) || [];
          const barbeiroNome = dbBarbers.find((b: any) => b.id === apt.barbeiro_id)?.nome || "Barbeiro Desconhecido";

          return (
            <div key={apt.id} className="rounded-2xl p-4 flex flex-col" style={{ backgroundColor: "var(--card)", border: `1.5px solid ${isPending ? "var(--border)" : s.border}`, opacity: (apt.status === "cancelled" || apt.status === "no_show") ? 0.65 : 1 }}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span style={{ color: "var(--foreground)", fontSize: "0.85rem", fontWeight: 700 }}>
                      {dataFormatada} às {apt.horario?.slice(0, 5)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: s.bg, color: s.color, fontSize: "0.65rem", fontWeight: 600, border: `1px solid ${s.border}` }}>
                      {s.label}
                    </span>
                  </div>
                  <p style={{ color: "var(--foreground)", fontSize: "0.9rem", fontWeight: 600 }}>Cliente: {apt.cliente?.nome || "Não informado"}</p>
                  <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginTop: "2px" }}>Barbeiro: {barbeiroNome}</p>
                </div>
                <p style={{ color: "#10B981", fontSize: "0.95rem", fontWeight: 700, flexShrink: 0 }}>
                  {formatBRL(Number(apt.valor_total || 0))}
                </p>
              </div>
              
              <div className="flex flex-wrap gap-1.5 mb-4">
                {servicosNomes.map((svc: string, idx: number) => (
                  <span key={idx} className="px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--secondary)", color: "var(--muted-foreground)", fontSize: "0.7rem" }}>
                    {svc}
                  </span>
                ))}
              </div>

              <div className="mt-auto"></div>

              {isPending && (
                <div className="flex flex-wrap gap-2 pt-3" style={{ borderTop: "1px solid var(--border)" }}>
                  <button onClick={() => handleUpdateStatus(apt.id, "done")} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl cursor-pointer hover:opacity-80 transition-opacity" style={{ backgroundColor: "rgba(16,185,129,0.12)", color: "#10B981", border: "1px solid rgba(16,185,129,0.25)", fontSize: "0.75rem", fontWeight: 600 }}>
                    <CheckCircle2 size={14} /> Concluir
                  </button>
                  <button onClick={() => handleUpdateStatus(apt.id, "no_show")} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl cursor-pointer hover:opacity-80 transition-opacity" style={{ backgroundColor: "rgba(245,158,11,0.1)", color: "#F59E0B", border: "1px solid rgba(245,158,11,0.2)", fontSize: "0.75rem", fontWeight: 600 }}>
                    <AlertCircle size={14} /> Falta
                  </button>
                  <button onClick={() => handleUpdateStatus(apt.id, "cancelled")} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl cursor-pointer hover:opacity-80 transition-opacity" style={{ backgroundColor: "rgba(239,68,68,0.08)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.2)", fontSize: "0.75rem", fontWeight: 600 }}>
                    <XCircle size={14} /> Cancelar
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {filteredAppts.length === 0 && (
          <div className="col-span-full py-8 text-center text-muted-foreground text-sm">
            Nenhum agendamento encontrado para os filtros selecionados.
          </div>
        )}
      </div>
    </div>
  );
}

function TabFaturamento({ dbAppointments, dbServices, dbBarbers }: any) {
  const [fatPeriod, setFatPeriod] = useState<Period>("mensal");
  const [fatService, setFatService] = useState("geral");
  const [fatStart, setFatStart] = useState("");
  const [fatEnd, setFatEnd] = useState("");

  let filtered = filterAppointmentsByPeriod(dbAppointments, fatPeriod, fatStart, fatEnd);
  let gross = 0;
  let count = 0;

  if (fatService === "geral") {
    gross = filtered.reduce((acc: number, a: any) => acc + Number(a.valor_total || 0), 0);
    count = filtered.length;
  } else {
    const servicoSelecionado = dbServices.find((s: any) => s.id === fatService);
    const precoServico = servicoSelecionado ? Number(servicoSelecionado.preco) : 0;
    filtered = filtered.filter((a: any) => a.itens?.some((i: any) => i.servico_id === fatService));
    count = filtered.length; 
    gross = count * precoServico;
  }

  const ticket = count > 0 ? gross / count : 0;

  const chartData = dbBarbers.map((b: any) => {
    const bAppts = filtered.filter((a: any) => a.barbeiro_id === b.id);
    let valor = 0;
    if (fatService === "geral") {
      valor = bAppts.reduce((acc: number, a: any) => acc + Number(a.valor_total || 0), 0);
    } else {
      const servicoSelecionado = dbServices.find((s: any) => s.id === fatService);
      const precoServico = servicoSelecionado ? Number(servicoSelecionado.preco) : 0;
      valor = bAppts.length * precoServico;
    }
    return { name: b.nome, valor };
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start gap-3 justify-between">
        <PeriodFilter value={fatPeriod} onChange={setFatPeriod} dateStart={fatStart} dateEnd={fatEnd} onDateStartChange={setFatStart} onDateEndChange={setFatEnd} />
        <select value={fatService} onChange={(e) => setFatService(e.target.value)} className="rounded-lg pl-3 pr-8 py-1.5 outline-none bg-secondary text-foreground border border-border text-sm cursor-pointer">
          <option value="geral">Todos os Serviços</option>
          {dbServices.map((s: any) => <option key={s.id} value={s.id}>{s.nome}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label={fatService === "geral" ? "Faturamento Total Bruto" : "Faturamento do Serviço"} value={formatBRL(gross)} icon={<DollarSign size={15} color="#10B981" />} />
        <MetricCard label={fatService === "geral" ? "Total de Clientes" : "Serviços Realizados"} value={String(count)} icon={<Users size={15} color="#6366F1" />} accent="#6366F1" />
        <MetricCard label="Ticket Médio" value={formatBRL(ticket)} icon={<TrendingUp size={15} color="#F59E0B" />} accent="#F59E0B" />
      </div>
      <div className="rounded-2xl p-5 bg-card border border-border">
        <p className="text-foreground text-sm font-semibold mb-4">Faturamento por Barbeiro</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ left: -10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? `R$${(v/1000).toFixed(1)}k` : `R$${v}`} />
            <Tooltip contentStyle={{ backgroundColor: "#1E293B", border: "1px solid #243347", borderRadius: "10px", color: "#F1F5F9" }} formatter={(v: number) => [formatBRL(v), "Bruto"]} />
            <Bar dataKey="valor" fill="#10B981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function TabProdutividade({ dbAppointments, dbBarbers }: any) {
  const [prodPeriod, setProdPeriod] = useState<Period>("mensal");
  const [prodBarber, setProdBarber] = useState("todos");
  const [prodStart, setProdStart] = useState("");
  const [prodEnd, setProdEnd] = useState("");

  const filtered = filterAppointmentsByPeriod(dbAppointments, prodPeriod, prodStart, prodEnd);
  const dbBarbersFiltered = prodBarber === "todos" ? dbBarbers : dbBarbers.filter((b: any) => b.id === prodBarber);

  const chartData = dbBarbersFiltered.map((b: any) => {
    const appts = filtered.filter((a: any) => a.barbeiro_id === b.id);
    const bruto = appts.reduce((acc: number, a: any) => acc + Number(a.valor_total || 0), 0);
    const count = appts.length;
    const ticket = count > 0 ? bruto / count : 0;
    const comissao = bruto * ((b.porcentagem_comissao ?? 60) / 100);
    const lucroCasa = bruto - comissao;
    return { name: b.nome, count, ticket, bruto, comissao, lucroCasa, pct: b.porcentagem_comissao ?? 60 };
  });

  return (
    <div className="flex flex-col gap-6">
      <PeriodFilter value={prodPeriod} onChange={setProdPeriod} dateStart={prodStart} dateEnd={prodEnd} onDateStartChange={setProdStart} onDateEndChange={setProdEnd} />
      <div className="flex flex-wrap items-start gap-3">
        <select
          value={prodBarber} onChange={(e) => setProdBarber(e.target.value)}
          className="rounded-lg pl-3 pr-8 py-1.5 outline-none bg-secondary text-foreground border border-border text-sm cursor-pointer"
        >
          <option value="todos">Todos os barbeiros</option>
          {dbBarbers.map((b: any) => <option key={b.id} value={b.id}>{b.nome}</option>)}
        </select>
      </div>
      <div className="rounded-2xl overflow-hidden bg-card border border-border p-5">
        <p className="text-foreground text-sm font-semibold mb-4">Gráfico de Produtividade (Atendimentos)</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: "#1E293B", border: "1px solid #243347", borderRadius: "10px", color: "#F1F5F9" }} formatter={(v: number) => [v, "Cortes"]} />
            <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-2xl overflow-hidden bg-card border border-border">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: "640px" }}>
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                {["Barbeiro", "Cortes", "Ticket Médio", "Fat. Bruto", "Comissão", "Lucro Casa"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-muted-foreground text-[0.7rem] font-bold uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chartData.map((row: any, i: number) => (
                <tr key={i} className="border-b border-border text-sm">
                  <td className="px-5 py-3.5 text-foreground font-medium">{row.name}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{row.count}</td>
                  <td className="px-5 py-3.5 text-foreground">{formatBRL(row.ticket)}</td>
                  <td className="px-5 py-3.5 text-foreground font-semibold">{formatBRL(row.bruto)}</td>
                  <td className="px-5 py-3.5 text-amber-500 font-medium">{formatBRL(row.comissao)} <span className="text-[0.68rem] text-muted-foreground">({row.pct}%)</span></td>
                  <td className="px-5 py-3.5 text-emerald-500 font-bold">{formatBRL(row.lucroCasa)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TabBarbeiros({ dbBarbers, setDbBarbers, fetchAllData }: any) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [selectedBarberId, setSelectedBarberId] = useState<string | null>(null);
  const [localBarber, setLocalBarber] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (selectedBarberId) {
      const b = dbBarbers.find((x: any) => x.id === selectedBarberId);
      setLocalBarber(b ? { ...b } : null);
    } else {
      setLocalBarber(null);
    }
  }, [selectedBarberId, dbBarbers]);

  const handlePromote = async () => {
    if (!inviteEmail) return;
    
    const term = inviteEmail.trim();

    let { data } = await supabase
      .from("perfis")
      .select("id")
      .ilike("email", term)
      .maybeSingle();
    
    if (!data) {
      const { data: fallbackData } = await supabase
        .from("perfis")
        .select("id")
        .ilike("nome", term)
        .maybeSingle();
      data = fallbackData;
    }

    if (!data) {
      toast.error("Erro: Usuário não encontrado no sistema.");
    } else {
      await supabase.from("perfis").update({ tipo: "barbeiro" }).eq("id", data.id);
      setInviteEmail("");
      toast.success("Usuário promovido a Barbeiro com sucesso!");
      fetchAllData();
    }
  };

  const updateLocal = (patch: any) => {
    setLocalBarber((prev: any) => ({ ...prev, ...patch }));
  };

  const toggleDayLocal = (day: string) => {
    const currentDays = localBarber.dias_trabalho || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter((d: string) => d !== day)
      : [...currentDays, day];
    updateLocal({ dias_trabalho: newDays });
  };

  const handleSaveChanges = async () => {
    if (!localBarber) return;
    setIsSaving(true);
    try {
      const patch = {
        porcentagem_comissao: localBarber.porcentagem_comissao,
        dias_trabalho: localBarber.dias_trabalho,
        horario_inicio: localBarber.horario_inicio,
        horario_termino: localBarber.horario_termino
      };
      const { error } = await supabase.from("perfis").update(patch).eq("id", localBarber.id);
      if (error) throw error;

      setDbBarbers((prev: any) => prev.map((b: any) => b.id === localBarber.id ? { ...b, ...patch } : b));
      toast.success("Alterações salvas com sucesso!");
    } catch (err: any) {
      toast.error("Erro ao salvar: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveBarber = async (id: string) => {
    if (!window.confirm("Deseja despromover este barbeiro de volta a cliente?")) return;
    await supabase.from("perfis").update({ tipo: "cliente" }).eq("id", id);
    setSelectedBarberId(null);
    toast.success("Barbeiro removido e rebaixado a cliente.");
    fetchAllData();
  };

  const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
    const h = Math.floor(i / 2).toString().padStart(2, '0');
    const m = (i % 2 === 0) ? '00' : '30';
    return `${h}:${m}`;
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-start">
      <div className="flex flex-col gap-4 lg:col-span-2">
        <div className="rounded-2xl p-4 bg-card border border-border flex flex-col gap-3">
          <p className="text-foreground text-sm font-semibold">Promover usuário a Barbeiro (Nome ou E-mail)</p>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={inviteEmail} 
              onChange={(e) => setInviteEmail(e.target.value)} 
              placeholder="Ex: usuario@email.com" 
              className="flex-1 rounded-xl px-4 py-2 bg-secondary border border-border text-foreground text-sm outline-none" 
            />
            <button onClick={handlePromote} className="px-4 py-2 rounded-xl bg-primary text-white font-semibold text-xs flex items-center gap-1.5"><UserPlus size={14} /> Adicionar</button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {dbBarbers.map((b: any) => (
            <button key={b.id} onClick={() => setSelectedBarberId(b.id === selectedBarberId ? null : b.id)} className="text-left rounded-2xl p-4 transition-all duration-200 flex items-center justify-between" style={{ backgroundColor: selectedBarberId === b.id ? "rgba(16,185,129,0.07)" : "var(--card)", border: selectedBarberId === b.id ? "1.5px solid #10B981" : "1.5px solid var(--border)" }}>
              <div>
                <p className="text-foreground font-semibold text-sm">{b.nome}</p>
                <p className="text-muted-foreground text-xs mt-0.5">Comissão fixa: {b.porcentagem_comissao ?? 60}%</p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>

      {localBarber && (
        <div className="rounded-2xl p-5 bg-card border border-primary/30 flex flex-col gap-4">
          <p className="text-foreground font-bold text-sm">Escala — {localBarber.nome}</p>
          <div className="flex flex-col gap-1.5">
            <label className="text-muted-foreground text-xs font-medium">% Comissão</label>
            <input 
              type="number" 
              value={localBarber.porcentagem_comissao ?? 60} 
              onChange={(e) => updateLocal({ porcentagem_comissao: Number(e.target.value) })} 
              className="w-20 rounded-xl px-3 py-1.5 bg-secondary text-foreground border border-border text-sm outline-none" 
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-muted-foreground text-xs font-medium">Dias de Trabalho (7 Dias Disponíveis)</label>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map(day => {
                const active = (localBarber.dias_trabalho || []).includes(day);
                return (
                  <button 
                    key={day} 
                    onClick={() => toggleDayLocal(day)} 
                    className="px-2.5 py-1 text-xs font-medium rounded-lg transition-colors border-none" 
                    style={{ backgroundColor: active ? "var(--primary)" : "var(--secondary)", color: active ? "#fff" : "var(--muted-foreground)" }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-muted-foreground text-xs">Entrada</label>
              <select 
                value={localBarber.horario_inicio?.slice(0,5) || "09:00"} 
                onChange={(e) => updateLocal({ horario_inicio: e.target.value })} 
                className="rounded-xl px-2 py-1.5 bg-secondary text-foreground border border-border text-xs outline-none cursor-pointer"
              >
                {TIME_OPTIONS.map(t => <option key={`start-${t}`} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-muted-foreground text-xs">Saída</label>
              <select 
                value={localBarber.horario_termino?.slice(0,5) || "18:00"} 
                onChange={(e) => updateLocal({ horario_termino: e.target.value })} 
                className="rounded-xl px-2 py-1.5 bg-secondary text-foreground border border-border text-xs outline-none cursor-pointer"
              >
                {TIME_OPTIONS.map(t => <option key={`end-${t}`} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <Separator className="bg-border my-1" />

          <div className="flex flex-col gap-2">
            <button 
              onClick={handleSaveChanges} 
              disabled={isSaving}
              className="w-full rounded-xl py-2 bg-primary text-primary-foreground font-bold text-xs transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isSaving ? "Salvando..." : "Confirmar Alterações"}
            </button>
            
            <button 
              onClick={() => handleRemoveBarber(localBarber.id)} 
              className="w-full rounded-xl py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs font-bold transition-colors"
            >
              Remover Barbeiro
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TabServicos({ dbServices, fetchAllData }: any) {
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState("30");

  const handleAddService = async () => {
    if (!newServiceName || !newServicePrice) return;
    await supabase.from("servicos").insert([{ nome: newServiceName, preco: Number(newServicePrice), duracao: Number(newServiceDuration) }]);
    setNewServiceName(""); setNewServicePrice("");
    toast.success("Serviço adicionado com sucesso!");
    fetchAllData();
  };

  const handleRemoveService = async (id: string) => {
    if (!window.confirm("Deseja excluir permanentemente este serviço?")) return;
    await supabase.from("servicos").delete().eq("id", id);
    toast.success("Serviço removido.");
    fetchAllData();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl p-5 bg-card border border-border flex flex-col gap-4">
        <p className="text-foreground text-sm font-semibold">Novo Serviço (Múltiplos de 30 Minutos)</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input value={newServiceName} onChange={(e) => setNewServiceName(e.target.value)} placeholder="Nome: Ex. Sobrancelha Navalhada" className="rounded-xl px-4 py-2.5 bg-secondary border border-border text-foreground text-sm outline-none" />
          <input type="number" value={newServicePrice} onChange={(e) => setNewServicePrice(e.target.value)} placeholder="Preço (R$): 20.00" className="rounded-xl px-4 py-2.5 bg-secondary border border-border text-foreground text-sm outline-none" />
          <select value={newServiceDuration} onChange={(e) => setNewServiceDuration(e.target.value)} className="rounded-xl px-4 py-2.5 bg-secondary border border-border text-foreground text-sm outline-none cursor-pointer">
            <option value="30">30 min</option>
            <option value="60">60 min (1h)</option>
            <option value="90">90 min (1h30)</option>
            <option value="120">120 min (2h)</option>
          </select>
        </div>
        <button onClick={handleAddService} className="self-start flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs border-none"><Plus size={14} /> Adicionar Serviço</button>
      </div>

      <div className="rounded-2xl overflow-hidden bg-card border border-border">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: "500px" }}>
            <thead>
              <tr className="border-b border-border bg-secondary/30 text-muted-foreground text-[0.7rem] font-bold uppercase tracking-wider">
                <th className="px-5 py-3 text-left whitespace-nowrap">Serviço</th>
                <th className="px-5 py-3 text-left whitespace-nowrap">Preço</th>
                <th className="px-5 py-3 text-left whitespace-nowrap">Duração</th>
                <th className="px-5 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody>
              {dbServices.map((s: any) => (
                <tr key={s.id} className="border-b border-border text-sm text-foreground">
                  <td className="px-5 py-3.5 font-medium whitespace-nowrap">{s.nome}</td>
                  <td className="px-5 py-3.5 text-emerald-500 font-bold whitespace-nowrap">{formatBRL(Number(s.preco))}</td>
                  <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">{s.duracao} min</td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => handleRemoveService(s.id)} className="text-red-500 bg-none border-none cursor-pointer">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TabClientes({ dbClients }: any) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 style={{ color: "var(--foreground)", fontSize: "1.1rem", fontWeight: 700, marginBottom: "4px" }}>Clientes</h2>
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>{dbClients.length} clientes cadastrados na plataforma.</p>
      </div>
      
      <div className="rounded-2xl overflow-hidden bg-card border border-border">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: "700px" }}>
            <thead>
              <tr className="border-b border-border bg-secondary/30 text-muted-foreground text-[0.7rem] font-bold uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Cliente</th>
                <th className="px-5 py-3 text-left">E-mail</th>
                <th className="px-5 py-3 text-left">Telefone</th>
                <th className="px-5 py-3 text-left">Criado Em</th>
              </tr>
            </thead>
            <tbody>
              {dbClients.map((c: any, i: number) => (
                <tr key={c.id} className="border-b border-border text-sm text-foreground" style={{ borderBottom: i < dbClients.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <td className="px-5 py-3.5 font-medium">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(16,185,129,0.15)", color: "#10B981", fontSize: "0.75rem", fontWeight: 700 }}>
                        {c.nome?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 500 }}>{c.nome}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">{c.email || "Não informado"}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{c.telefone || "Não informado"}</td>
                  <td className="px-5 py-3.5 text-muted-foreground">{new Date(c.created_at).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
              {dbClients.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-muted-foreground text-sm">
                    Nenhum cliente cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ─── ESTRUTURA INTERNA DO INTERFACES LAYOUT ────────────────────────────── */

function AdminLayoutContent({ activeTab, setActiveTab }: { activeTab: Tab, setActiveTab: (t: Tab) => void }) {
  const navigate = useNavigate();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const [adminName, setAdminName] = useState("Administrador");
  const [adminEmail, setAdminEmail] = useState("");

  const [dbServices, setDbServices] = useState<any[]>([]);
  const [dbBarbers, setDbBarbers] = useState<any[]>([]);
  const [dbClients, setDbClients] = useState<any[]>([]);
  const [dbAppointments, setDbAppointments] = useState<any[]>([]);
  const [globalLoading, setGlobalLoading] = useState(true);

  async function fetchAllData() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/login");
        return;
      }

      const { data: myProfile } = await supabase
        .from("perfis")
        .select("nome, tipo")
        .eq("id", user.id)
        .single();
      
      if (!myProfile || myProfile.tipo !== "adm") {
        if (myProfile?.tipo === "barbeiro") navigate("/barbeiro/dashboard");
        else if (myProfile?.tipo === "cliente") navigate("/cliente/dashboard");
        else navigate("/login");
        return; 
      }

      setAdminEmail(user.email ?? "");
      setAdminName(myProfile.nome);

      const [servs, profs, appts] = await Promise.all([
        supabase.from("servicos").select("*").order("nome"),
        supabase.from("perfis").select("*").order("nome"),
        supabase.from("agendamentos").select(`
          id, data_agendamento, horario, status, valor_total, barbeiro_id, 
          cliente:cliente_id(nome), 
          itens:agendamento_itens(servico_id, servico:servico_id(nome))
        `)
      ]);

      if (servs.data) setDbServices(servs.data);
      if (profs.data) {
        setDbBarbers(profs.data.filter((p: any) => p.tipo === "barbeiro"));
        setDbClients(profs.data.filter((p: any) => p.tipo === "cliente"));
      }
      if (appts.data) setDbAppointments(appts.data);

    } catch (err) {
      console.error(err);
    } finally {
      setGlobalLoading(false);
    }
  }

  useEffect(() => { fetchAllData(); }, []);

  const renderActiveTab = () => {
    if (globalLoading) return <p className="text-muted-foreground text-sm">Carregando painel analítico...</p>;
    switch (activeTab) {
      case "agendamentos":  return <TabAgendamentos dbAppointments={dbAppointments} setDbAppointments={setDbAppointments} dbBarbers={dbBarbers} />;
      case "faturamento":   return <TabFaturamento dbAppointments={dbAppointments} dbServices={dbServices} dbBarbers={dbBarbers} />;
      case "produtividade": return <TabProdutividade dbAppointments={dbAppointments} dbBarbers={dbBarbers} />;
      case "barbeiros":     return <TabBarbeiros dbBarbers={dbBarbers} setDbBarbers={setDbBarbers} fetchAllData={fetchAllData} />;
      case "servicos":      return <TabServicos dbServices={dbServices} fetchAllData={fetchAllData} />;
      case "clientes":      return <TabClientes dbClients={dbClients} />;
      default: return null;
    }
  };

  return (
    <>
      <Sidebar collapsible="icon" className="bg-[#111827] overflow-x-hidden border-r border-white/5">
        <SidebarHeader className="p-0 overflow-hidden">
          <div className={`flex items-center py-4 w-full transition-all duration-200 ${isCollapsed ? "justify-center px-0 gap-0" : "px-4 gap-3"}`} style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-500 shrink-0 select-none">
              <Scissors size={15} color="#fff" />
            </div>
            {!isCollapsed && (
              <div className="animate-in fade-in duration-200 whitespace-nowrap overflow-hidden">
                <p style={{ color: "#F1F5F9", fontSize: "0.875rem", fontWeight: 700, lineHeight: 1.1 }}>BarberFlow</p>
                <p style={{ color: "rgba(148,163,184,0.8)", fontSize: "0.65rem" }}>Admin</p>
              </div>
            )}
          </div>
        </SidebarHeader>
        <SidebarContent className="overflow-x-hidden" style={{ paddingTop: "8px" }}>
          <SidebarMenu>
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton isActive={isActive} onClick={() => setActiveTab(item.key)} tooltip={item.label} style={{ color: isActive ? "#10B981" : "rgba(148,163,184,0.85)", backgroundColor: isActive ? "rgba(16,185,129,0.12)" : "transparent", borderRadius: "10px", margin: "1px 8px", fontWeight: isActive ? 600 : 400 }}>
                    {item.icon}<span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="overflow-x-hidden">
          <Separator style={{ backgroundColor: "rgba(255,255,255,0.07)", marginBottom: "8px" }} />
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={async () => { await supabase.auth.signOut(); navigate("/login"); }} tooltip="Sair" style={{ color: "#EF4444", borderRadius: "10px", margin: "1px 8px" }}><LogOut size={17} /><span>Sair</span></SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <div className="flex-1 flex flex-col min-w-0 bg-[#1E293B]">
        <div className="flex items-center justify-between px-6 py-4 shrink-0" style={{ borderBottom: "1px solid var(--border)", backgroundColor: "var(--card)" }}>
          <div className="flex items-center gap-3">
            <SidebarTrigger className="cursor-pointer text-muted-foreground" />
            <div>
              <p className="text-muted-foreground text-[0.72rem]">Gerenciamento Geral</p>
              <h1 className="text-foreground text-sm font-bold capitalize">
                {NAV_ITEMS.find((n) => n.key === activeTab)?.label}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-foreground text-xs font-semibold">{adminName}</p>
              <p className="text-muted-foreground text-[0.7rem]">{adminEmail}</p>
            </div>
            <div className="w-9 h-9 rounded-full flex items-center justify-center bg-emerald-500 text-white font-bold text-xs shrink-0 select-none">
              {adminName.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">{renderActiveTab()}</div>
      </div>
    </>
  );
}

/* ─── EXPORT PRINCIPAL DA PÁGINA ───────────────────────────────────────── */
export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>("agendamentos");

  return (
    <SidebarProvider defaultOpen={true}
      style={{
        "--sidebar": "222.2 47.4% 11.2%",
        "--sidebar-foreground": "210 40% 98%",
        "--sidebar-border": "215 28% 17%",
        "--sidebar-accent": "160 84% 39%",
        "--sidebar-accent-foreground": "210 40% 98%",
        "--sidebar-primary": "160 84% 39%",
        "--sidebar-primary-foreground": "0 0% 100%",
        "--sidebar-ring": "160 84% 39%",
      } as React.CSSProperties}
    >
      <style dangerouslySetInnerHTML={{__html: `
        [data-sidebar="sidebar"], div[data-mobile="true"] {
          background-color: #111827 !important;
          border-right-color: rgba(255,255,255,0.07) !important;
        }
        [data-mobile="true"] * { color: #F1F5F9; }
        [data-sidebar="menu-button"] { color: rgba(148,163,184,0.85) !important; }
        [data-sidebar="menu-button"][data-active="true"] { background-color: rgba(16,185,129,0.12) !important; color: #10B981 !important; }
        [data-mobile="true"] button svg.lucide-x { color: rgba(148,163,184,0.8) !important; }
      `}} />

      <div className="flex min-h-screen w-full" style={{ backgroundColor: "var(--background)", fontFamily: "var(--font-family)" }}>
        <AdminLayoutContent activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </SidebarProvider>
  );
}