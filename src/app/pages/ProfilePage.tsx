import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, User, Mail, Phone, Calendar, Clock } from "lucide-react";
import { Separator } from "../components/ui/separator";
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

interface HistoryItem {
  id: string;
  date: string;
  time: string;
  person: string;
  services: string;
  price: string;
  status: "pending" | "done" | "no_show" | "cancelled";
}

function formatBRL(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function ProfilePage() {
  const navigate = useNavigate();

  // Estados dos inputs de dados
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"cliente" | "barbeiro" | "adm">("cliente");
  const [userId, setUserId] = useState<string | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadProfileData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/login");
          return;
        }
        setUserId(user.id);
        
        const { data: perfil } = await supabase
          .from("perfis")
          .select("*")
          .eq("id", user.id)
          .single();

        if (perfil) {
          setName(perfil.nome);
          setRole(perfil.tipo);
          setPhone(perfil.telefone || ""); 
          setEmail(perfil.email || user.email || "");
        }

        let query = supabase.from("agendamentos").select(`
          id, data_agendamento, horario, status, valor_total,
          cliente:cliente_id ( nome ),
          barbeiro:barbeiro_id ( nome ),
          itens:agendamento_itens (
            servico:servico_id ( nome )
          )
        `);

        if (perfil?.tipo === "barbeiro") {
          query = query.eq("barbeiro_id", user.id);
        } else {
          query = query.eq("cliente_id", user.id); 
        }

        const { data: agendamentosDb } = await query.order("data_agendamento", { ascending: false });

        if (agendamentosDb) {
          const mappedHistory: HistoryItem[] = agendamentosDb.map((a: any) => {
            const servicosNomes = a.itens?.map((i: any) => i.servico?.nome).join(", ") || "Serviço Geral";
            
            return {
              id: a.id,
              date: a.data_agendamento,
              time: a.horario?.slice(0, 5),
              person: perfil?.tipo === "barbeiro" ? a.cliente?.nome : a.barbeiro?.nome,
              services: servicosNomes,
              price: formatBRL(Number(a.valor_total)),
              status: a.status
            };
          });
          setHistory(mappedHistory);
        }

      } catch (error) {
        console.error("Erro ao carregar dados do perfil:", error);
      } finally {
        setLoading(false);
      }
    }
    loadProfileData();
  }, [navigate]);

  // Máscara de Telefone Inteligente (XX) XXXXX-XXXX
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, ""); 
    if (val.length > 11) val = val.slice(0, 11); 

    if (val.length > 2 && val.length <= 6) {
      val = `(${val.slice(0, 2)}) ${val.slice(2)}`;
    } else if (val.length > 6 && val.length <= 10) {
      val = `(${val.slice(0, 2)}) ${val.slice(2, 6)}-${val.slice(6)}`;
    } else if (val.length > 10) {
      val = `(${val.slice(0, 2)}) ${val.slice(2, 7)}-${val.slice(7)}`;
    }
    setPhone(val);
  };

  // 🛡️ Cancelar agendamento direto pelo histórico (O Modal cuida da confirmação)
  const handleCancelAppointment = async (id: string) => {
    try {
      const { error } = await supabase
        .from("agendamentos")
        .update({ status: "cancelled" })
        .eq("id", id);

      if (error) throw error;

      setHistory((prev) => prev.map(item => item.id === id ? { ...item, status: "cancelled" } : item));
      toast.success("Agendamento cancelado com sucesso!"); 
    } catch (err: any) {
      toast.error("Erro ao cancelar: " + err.message); 
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.warning("O nome não pode estar em branco."); 
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      toast.warning("Por favor, insira um formato de e-mail válido."); 
      return;
    }

    setSaving(true);
    let changedEmail = false;

    try {
      // 1. Atualizar e-mail de Auth APENAS se houver mudança real
      const { data: { user } } = await supabase.auth.getUser();
      const currentEmail = user?.email?.trim().toLowerCase();
      const inputEmail = email.trim().toLowerCase();

      if (user && currentEmail !== inputEmail) {
        const { error: authError } = await supabase.auth.updateUser({ email: inputEmail });
        if (authError) throw authError;
        changedEmail = true;
      }

      // 2. Atualizar dados na tabela pública 'perfis'
      const { error: profileError } = await supabase
        .from("perfis")
        .update({ 
          nome: name,
          telefone: phone,
          email: inputEmail 
        })
        .eq("id", userId);

      if (profileError) throw profileError;
      
      // Exibe os alertas corretamente
      if (changedEmail) {
        toast.success("Dados salvos! Aviso: Como você alterou seu e-mail de login, verifique sua caixa de entrada para confirmá-lo.", { duration: 6000 });
      } else {
        toast.success("Dados pessoais atualizados com sucesso!"); 
      }
    } catch (err: any) {
      toast.error("Erro ao salvar dados: " + err.message); 
    } finally {
      setSaving(false);
    }
  };

  const STATUS_LABELS: Record<HistoryItem["status"], { txt: string; color: string }> = {
    pending:   { txt: "Aguardando",  color: "#F59E0B" },
    done:      { txt: "Concluído",   color: "#10B981" },
    no_show:   { txt: "Faltou",      color: "#EF4444" },
    cancelled: { txt: "Cancelado",   color: "#64748B" },
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}>
        <p className="text-sm font-medium">Carregando perfil...</p>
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
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 cursor-pointer"
          style={{ background: "none", border: "none", color: "var(--primary)", fontSize: "0.85rem", fontWeight: 500, padding: 0 }}
        >
          <ArrowLeft size={16} /> Voltar
        </button>
        <span style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", fontWeight: 600, textTransform: "uppercase" }}>
          Perfil {role === "adm" ? "ADMIN" : role.toUpperCase()}
        </span>
      </div>

      {/* Body Area */}
      <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-6">
        
        {/* Section: Personal Info */}
        <section className="flex flex-col gap-3.5">
          <h2 style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 700 }}>Meus Dados Pessoais</h2>
          
          {/* Input Name */}
          <div className="flex flex-col gap-1.5">
            <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>Nome Completo</label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl pl-10 pr-4 py-2.5 outline-none transition-all"
                style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.85rem" }}
              />
              <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
            </div>
          </div>

          {/* Input Phone (Com Máscara) */}
          <div className="flex flex-col gap-1.5">
            <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>Telefone / WhatsApp</label>
            <div className="relative">
              <input
                type="tel"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="(11) 90000-0000"
                className="w-full rounded-xl pl-10 pr-4 py-2.5 outline-none transition-all"
                style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.85rem" }}
              />
              <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
            </div>
          </div>

          {/* Input Email */}
          <div className="flex flex-col gap-1.5">
            <label style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", fontWeight: 500 }}>E-mail de Login</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl pl-10 pr-4 py-2.5 outline-none transition-all"
                style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", fontSize: "0.85rem" }}
              />
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full rounded-xl py-3 mt-2 cursor-pointer transition-all duration-150 active:scale-[0.98]"
            style={{ 
              backgroundColor: "var(--primary)", 
              color: "var(--primary-foreground)", 
              border: "none", 
              fontSize: "0.9rem", 
              fontWeight: 600,
              opacity: saving ? 0.6 : 1,
              boxShadow: saving ? "none" : "0 4px 14px rgba(16,185,129,0.25)"
            }}
          >
            {saving ? "Salvando alterações..." : "Salvar Alterações"}
          </button>
        </section>

        <Separator style={{ backgroundColor: "var(--border)" }} />

        {/* Section: Dynamic History */}
        {role !== "adm" && (
          <section className="flex flex-col gap-3.5">
            <h2 style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 700 }}>
              {role === "barbeiro" ? "Minha Agenda de Atendimentos" : "Meus Agendamentos"}
            </h2>

            <div className="flex flex-col gap-3">
              {history.map((item) => {
                const badge = STATUS_LABELS[item.status];
                const isPending = item.status === "pending";

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl p-4 flex flex-col gap-2.5"
                    style={{ 
                      backgroundColor: "var(--card)", 
                      border: "1px solid var(--border)",
                      opacity: (item.status === "cancelled" || item.status === "no_show") ? 0.65 : 1
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 600 }}>
                          {item.services}
                        </p>
                        <p style={{ color: "var(--muted-foreground)", fontSize: "0.72rem", marginTop: "2px" }}>
                          {role === "barbeiro" ? `Cliente: ${item.person || "Não informado"}` : `Profissional: ${item.person || "Barbeiro"}`}
                        </p>
                      </div>
                      <span style={{ color: badge.color, fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase" }}>
                        {badge.txt}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                      <div className="flex items-center gap-1">
                        <Calendar size={13} style={{ color: "var(--primary)" }} />
                        <span>{item.date?.split("-").reverse().join("/")}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={13} style={{ color: "var(--primary)" }} />
                        <span>{item.time}</span>
                      </div>
                      <span className="ml-auto font-bold" style={{ color: "var(--foreground)" }}>
                        {item.price}
                      </span>
                    </div>

                    {/* 🛡️ MODAL DE CANCELAMENTO CUSTOMIZADO */}
                    {isPending && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button
                            className="w-full mt-2 rounded-xl py-2 cursor-pointer transition-all duration-150"
                            style={{
                              backgroundColor: "rgba(239,68,68,0.08)",
                              color: "#EF4444",
                              border: "1px solid rgba(239,68,68,0.2)",
                              fontSize: "0.8rem",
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
                              Tem certeza que deseja cancelar este agendamento? Esta ação não pode ser desfeita.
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
                              onClick={() => handleCancelAppointment(item.id)}
                              className="rounded-xl cursor-pointer"
                              style={{ backgroundColor: "#EF4444", color: "#fff", border: "none" }}
                            >
                              Sim, cancelar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                );
              })}

              {history.length === 0 && (
                <p className="text-center py-6" style={{ color: "var(--muted-foreground)", fontSize: "0.82rem" }}>
                  Nenhum registro encontrado no histórico.
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}