import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Scissors, Calendar, User, Clock, CheckCircle2,
  AlertTriangle, ArrowRight, Check, X, LogOut, ClipboardList,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner"; 

// 🛡️ IMPORTANDO O MODAL DE CONFIRMAÇÃO
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../components/ui/alert-dialog";

// 🔌 CONEXÃO SUPABASE
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL, 
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export interface Service {
  id: string;
  name: string;
  price: string;
  priceNum: number;
  duration: string;
}

function formatBRL(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function ClientDashboardPage() {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("Cliente");
  const [userId, setUserId] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeAppointment, setActiveAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/login");
          return;
        }
        setUserId(user.id);

        const { data: perfil } = await supabase
          .from("perfis")
          .select("nome, tipo")
          .eq("id", user.id)
          .single();

        if (!perfil || perfil.tipo !== "cliente") {
          if (perfil?.tipo === "adm") navigate("/admin/dashboard");
          else if (perfil?.tipo === "barbeiro") navigate("/barbeiro/dashboard");
          else navigate("/login");
          return; 
        }

        if (perfil) setUserName(perfil.nome);

        const { data: servicosDb } = await supabase
          .from("servicos")
          .select("*")
          .order("nome", { ascending: true });
        
        if (servicosDb) {
          const mapped: Service[] = servicosDb.map(s => ({
            id: s.id,
            name: s.nome,
            price: formatBRL(Number(s.preco)),
            priceNum: Number(s.preco),
            duration: `${s.duracao} min`,
          }));
          setServices(mapped);
        }

        const { data: agendamentoPendente } = await supabase
          .from("agendamentos")
          .select(`
            id, data_agendamento, horario, status, valor_total,
            barbeiro:barbeiro_id ( nome )
          `)
          .eq("cliente_id", user.id)
          .eq("status", "pending")
          .maybeSingle();

        if (agendamentoPendente) {
          setActiveAppointment(agendamentoPendente);
        }

      } catch (error) {
        console.error("Erro ao carregar dados do dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [navigate]);

  // Função LIMPA: O Modal cuidará da confirmação antes de disparar isso
  const handleCancelAppointment = async () => {
    if (!activeAppointment) return;

    try {
      const { error } = await supabase
        .from("agendamentos")
        .update({ status: "cancelled" })
        .eq("id", activeAppointment.id);

      if (error) throw error;

      toast.success("Agendamento cancelado com sucesso!"); 
      setActiveAppointment(null); 
    } catch (err: any) {
      toast.error("Erro ao cancelar: " + err.message); 
    }
  };

  const toggleService = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedServices = services.filter((s) => selectedIds.includes(s.id));
  const totalPrice = selectedServices.reduce((acc, s) => acc + s.priceNum, 0);

  const handleAdvance = () => {
    if (selectedServices.length === 0) return;
    navigate("/cliente/agendamento/passo2", { state: { services: selectedServices } });
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}>
        <p className="text-sm font-medium">Carregando seu painel...</p>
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
            Bem-vindo de volta
          </p>
          <h1 style={{ color: "var(--foreground)", fontSize: "1.3rem", fontWeight: 700, lineHeight: 1.2 }}>
            Olá, {userName} 👋
          </h1>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              style={{
                backgroundColor: "var(--secondary)",
                border: "1px solid var(--border)",
                color: "var(--foreground)",
                fontSize: "0.875rem",
                fontWeight: 700,
              }}
            >
              {userName[0]?.toUpperCase()}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            style={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              minWidth: "185px",
              boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
            }}
          >
            <DropdownMenuItem
              className="cursor-pointer gap-2.5"
              style={{ color: "var(--foreground)" }}
              onClick={() => navigate("/perfil")}
            >
              <User size={14} /> Meu Perfil
            </DropdownMenuItem>
            <DropdownMenuSeparator style={{ backgroundColor: "var(--border)" }} />
            <DropdownMenuItem
              className="cursor-pointer gap-2.5"
              style={{ color: "#EF4444" }}
              onClick={async () => {
                await supabase.auth.signOut();
                navigate("/login");
              }}
            >
              <LogOut size={14} /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body Area */}
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">
        {activeAppointment ? (
          /* ESTADO CONDICIONAL: SE JÁ TEM AGENDAMENTO EM ABERTO */
          <div className="flex flex-col gap-4 mt-2">
            <div className="flex items-center gap-2">
              <ClipboardList size={15} style={{ color: "var(--primary)" }} />
              <h2 style={{ color: "var(--foreground)", fontSize: "0.9rem", fontWeight: 700 }}>
                Seu Próximo Corte
              </h2>
            </div>

            <div
              className="rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden"
              style={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
              }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <Badge
                    variant="outline"
                    style={{
                      backgroundColor: "rgba(16,185,129,0.1)",
                      color: "#10B981",
                      borderColor: "rgba(16,185,129,0.2)",
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      padding: "2px 8px",
                    }}
                  >
                    🟢 CONFIRMADO
                  </Badge>
                  <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", fontWeight: 700, marginTop: "8px" }}>
                    Atendimento com {activeAppointment.barbeiro?.nome}
                  </h3>
                </div>
                <p style={{ color: "var(--primary)", fontSize: "1.1rem", fontWeight: 800 }}>
                  {formatBRL(Number(activeAppointment.valor_total))}
                </p>
              </div>

              <div className="flex flex-col gap-2" style={{ color: "var(--muted-foreground)", fontSize: "0.82rem" }}>
                <div className="flex items-center gap-2">
                  <Calendar size={14} style={{ color: "var(--primary)" }} />
                  <span>Data: {activeAppointment.data_agendamento.split("-").reverse().join("/")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} style={{ color: "var(--primary)" }} />
                  <span>Horário: {activeAppointment.horario?.slice(0, 5)}</span>
                </div>
              </div>

              {/* 🛡️ MODAL DE CANCELAMENTO CUSTOMIZADO */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    className="w-full rounded-xl py-3 mt-2 cursor-pointer transition-all duration-150"
                    style={{
                      backgroundColor: "rgba(239,68,68,0.08)",
                      color: "#EF4444",
                      border: "1px solid rgba(239,68,68,0.2)",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                    }}
                  >
                    Cancelar Agendamento
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "16px", padding: "24px" }}>
                  <AlertDialogHeader>
                    <AlertDialogTitle style={{ color: "var(--foreground)", fontSize: "1.1rem" }}>
                      Cancelar Agendamento
                    </AlertDialogTitle>
                    <AlertDialogDescription style={{ color: "var(--muted-foreground)", fontSize: "0.85rem", marginTop: "8px" }}>
                      Tem certeza que deseja cancelar seu horário com o barbeiro <strong>{activeAppointment.barbeiro?.nome}</strong>? Esta ação liberará o horário para outro cliente.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter style={{ marginTop: "16px" }}>
                    <AlertDialogCancel 
                      className="rounded-xl cursor-pointer" 
                      style={{ backgroundColor: "transparent", color: "var(--foreground)", border: "1px solid var(--border)" }}
                    >
                      Voltar
                    </AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleCancelAppointment}
                      className="rounded-xl cursor-pointer"
                      style={{ backgroundColor: "#EF4444", color: "#fff", border: "none" }}
                    >
                      Sim, cancelar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

            </div>
          </div>
        ) : (
          /* ESTADO CONDICIONAL: SE NÃO HÁ AGENDAMENTO, EXIBE O NOVO FLUXO */
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "var(--primary)", color: "#fff", fontSize: "0.65rem", fontWeight: 700 }}
              >
                1
              </span>
              <h2 style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 700 }}>
                Agende seu horário
              </h2>
            </div>
            <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", marginBottom: "1rem" }}>
              Selecione um ou mais serviços desejados abaixo:
            </p>

            <div className="flex flex-col gap-2.5">
              {services.map((service) => {
                const isSelected = selectedIds.includes(service.id);
                return (
                  <button
                    key={service.id}
                    onClick={() => toggleService(service.id)}
                    className="w-full text-left rounded-2xl p-4 cursor-pointer transition-all duration-200 flex items-center justify-between"
                    style={{
                      backgroundColor: isSelected ? "rgba(16,185,129,0.07)" : "var(--card)",
                      border: isSelected ? "1.5px solid #10B981" : "1.5px solid var(--border)",
                    }}
                  >
                    <div className="flex-1 pr-4 min-w-0">
                      <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 600 }}>
                        {service.name}
                      </p>
                      <p style={{ color: "var(--muted-foreground)", fontSize: "0.72rem", marginTop: "2px" }}>
                        Duração: {service.duration}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 700 }}>
                        {service.price}
                      </p>
                      <div
                        className="w-5 h-5 rounded-md flex items-center justify-center transition-colors"
                        style={{
                          backgroundColor: isSelected ? "#10B981" : "var(--secondary)",
                          border: isSelected ? "none" : "1px solid var(--border)",
                        }}
                      >
                        {isSelected && <Check size={12} color="#fff" strokeWidth={3} />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sticky footer — Só exibe se NÃO houver agendamento em aberto */}
      {!activeAppointment && (
        <div
          className="shrink-0 px-5 py-4"
          style={{ backgroundColor: "var(--card)", borderTop: "1px solid var(--border)" }}
        >
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginBottom: "1px" }}>
                {selectedServices.length === 0
                  ? "Nenhum serviço selecionado"
                  : `${selectedServices.length} serviço${selectedServices.length > 1 ? "s" : ""} selecionado${selectedServices.length > 1 ? "s" : ""}`}
              </p>
              {selectedServices.length > 0 && (
                <p
                  className="truncate max-w-[240px]"
                  style={{ color: "var(--foreground)", fontSize: "0.8rem", fontWeight: 500 }}
                >
                  {selectedServices.map((s) => s.name).join(", ")}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p style={{ color: "var(--muted-foreground)", fontSize: "0.72rem" }}>Valor Total</p>
              <p style={{ color: "#10B981", fontSize: "1.05rem", fontWeight: 700 }}>
                {formatBRL(totalPrice)}
              </p>
            </div>
          </div>

          <button
            onClick={handleAdvance}
            disabled={selectedServices.length === 0}
            className="w-full rounded-xl py-3.5 transition-all duration-200 flex items-center justify-center gap-1.5 active:scale-[0.98]"
            style={{
              backgroundColor: selectedServices.length > 0 ? "var(--primary)" : "var(--secondary)",
              color: selectedServices.length > 0 ? "#fff" : "var(--muted-foreground)",
              border: "none",
              fontSize: "0.95rem",
              fontWeight: 600,
              cursor: selectedServices.length > 0 ? "pointer" : "not-allowed",
              opacity: selectedServices.length > 0 ? 1 : 0.5,
              boxShadow: selectedServices.length > 0 ? "0 4px 18px rgba(16,185,129,0.3)" : "none",
            }}
          >
            Avançar para Barbeiro <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}