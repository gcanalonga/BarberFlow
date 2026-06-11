import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { ArrowLeft, Star, Calendar as CalendarIcon, X } from "lucide-react";
import { format, isToday, isTomorrow, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Separator } from "../components/ui/separator";
import { Calendar } from "../components/ui/calendar";
import { toast } from "sonner"; // 🛡️ Importação do Toast
import type { Service } from "./ClientDashboardPage";

// 🔌 CONEXÃO SUPABASE
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL, 
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface Barber {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  color: string;
  initial: string;
  dias_trabalho: string[];
  horario_inicio: string;
  horario_termino: string;
}

interface Slot {
  time: string;
  disabled: boolean;
}

const DAYS_MAP = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function timeToMins(timeStr: string) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + (m || 0);
}

function minsToTime(mins: number) {
  const h = Math.floor(mins / 60).toString().padStart(2, '0');
  const m = (mins % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={11}
          fill={i <= Math.round(rating) ? "#F59E0B" : "none"}
          stroke={i <= Math.round(rating) ? "#F59E0B" : "#64748B"}
        />
      ))}
      <span style={{ color: "var(--muted-foreground)", fontSize: "0.7rem", marginLeft: "3px" }}>{rating}</span>
    </div>
  );
}

export function BookingStep2Page() {
  const navigate = useNavigate();
  const location = useLocation();
  const services: Service[] = location.state?.services ?? [];
  const totalNum = services.reduce((acc, s) => acc + s.priceNum, 0);
  const totalDuration = services.reduce((acc, s) => acc + Number((s as any).duracao || 30), 0);

  const today = new Date();
  
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [daySlots, setDaySlots] = useState<Slot[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    async function loadBarbers() {
      try {
        const { data: DBBarbers } = await supabase
          .from("perfis")
          .select("id, nome, dias_trabalho, horario_inicio, horario_termino")
          .eq("tipo", "barbeiro");

        if (DBBarbers) {
          const colors = ["#6366F1", "#F59E0B", "#8B5CF6", "#10B981"];
          const mapped: Barber[] = DBBarbers.map((b, index) => ({
            id: b.id,
            name: b.nome,
            specialty: "Profissional Especialista",
            rating: 5, 
            color: colors[index % colors.length],
            initial: b.nome[0]?.toUpperCase() || "B",
            dias_trabalho: b.dias_trabalho || DAYS_MAP,
            horario_inicio: b.horario_inicio || "09:00",
            horario_termino: b.horario_termino || "18:00"
          }));
          setBarbers(mapped);
          if (mapped.length > 0) setSelectedBarber(mapped[0].id);
        }
      } catch (err) {
        console.error("Erro ao carregar barbeiros:", err);
      } finally {
        setLoading(false);
      }
    }
    loadBarbers();
  }, []);

  useEffect(() => {
    async function calculateSlots() {
      const barber = barbers.find(b => b.id === selectedBarber);
      if (!barber) {
        setDaySlots([]);
        return;
      }

      const selectedDayName = DAYS_MAP[selectedDate.getDay()];
      if (!barber.dias_trabalho.includes(selectedDayName)) {
        setDaySlots([]);
        return;
      }

      const formattedDate = format(selectedDate, "yyyy-MM-dd");
      
      const { data: appointments } = await supabase
        .from("agendamentos")
        .select(`
          horario, 
          itens:agendamento_itens(servico:servico_id(duracao))
        `)
        .eq("barbeiro_id", barber.id)
        .eq("data_agendamento", formattedDate)
        .in("status", ["pending", "done"]);

      const occupiedIntervals = (appointments || []).map(appt => {
        const startMins = timeToMins(appt.horario.slice(0, 5));
        let duration = 0;
        appt.itens?.forEach((i: any) => {
           duration += Number(i.servico?.duracao || 30);
        });
        if (duration === 0) duration = 30; 
        return { start: startMins, end: startMins + duration };
      });

      const startOfDayMins = timeToMins(barber.horario_inicio);
      const endOfDayMins = timeToMins(barber.horario_termino);

      const now = new Date();
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const isTodayStr = formattedDate === format(now, "yyyy-MM-dd");

      const generatedSlots: Slot[] = [];

      for (let m = startOfDayMins; m <= endOfDayMins - 30; m += 30) {
        const slotEnd = m + totalDuration;
        let disabled = false;

        if (isTodayStr && m <= currentMins) disabled = true;
        else if (slotEnd > endOfDayMins) disabled = true;
        else {
          disabled = occupiedIntervals.some(occ => {
             return m < occ.end && slotEnd > occ.start;
          });
        }

        generatedSlots.push({ time: minsToTime(m), disabled });
      }

      setDaySlots(generatedSlots);
    }

    calculateSlots();
  }, [selectedBarber, selectedDate, totalDuration, barbers]);

  const barber = barbers.find((b) => b.id === selectedBarber);
  const isReady = selectedBarber && selectedTime;
  const isWorkingDay = barber?.dias_trabalho?.includes(DAYS_MAP[selectedDate.getDay()]);

  const handleDateSelect = (d: Date | undefined) => {
    if (!d) return;
    setSelectedDate(d);
    setSelectedTime(null);
    setShowCalendar(false);
  };

  const handleDayTab = (offset: 0 | 1) => {
    const d = addDays(today, offset);
    setSelectedDate(d);
    setSelectedTime(null);
    setShowCalendar(false);
  };

  const handleConfirm = async () => {
    if (!isReady || services.length === 0 || booking) return;

    setBooking(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Sessão expirada. Faça login novamente."); // 🛡️ Toast
        navigate("/login");
        return;
      }

      const formattedDate = format(selectedDate, "yyyy-MM-dd");

      const { data: newAgendamento, error: masterError } = await supabase
        .from("agendamentos")
        .insert([
          {
            cliente_id: user.id,
            barbeiro_id: selectedBarber,
            data_agendamento: formattedDate,
            horario: `${selectedTime}:00`,
            valor_total: totalNum,
            status: "pending"
          }
        ])
        .select()
        .single();

      if (masterError) throw masterError;

      if (newAgendamento) {
        const itensParaGravar = services.map(s => ({
          agendamento_id: newAgendamento.id,
          servico_id: s.id
        }));

        const { error: itensError } = await supabase
          .from("agendamento_itens")
          .insert(itensParaGravar);

        if (itensError) throw itensError;

        toast.success("Seu agendamento foi confirmado com sucesso!"); // 🛡️ Toast
        navigate("/cliente/dashboard", { state: { confirmed: true } });
      }

    } catch (err: any) {
      toast.error("Erro ao salvar agendamento: " + err.message); // 🛡️ Toast
    } finally {
      setBooking(false);
    }
  };

  const summaryLabel = isReady && barber && services.length > 0
    ? `${services.map((s) => s.name).join(" + ")} com ${barber.name} · ${selectedTime}`
    : null;

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center" style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}>
        <p className="text-sm font-medium">Carregando profissionais...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen max-w-lg mx-auto flex flex-col"
      style={{ backgroundColor: "var(--background)", fontFamily: "var(--font-family)" }}
    >
      {/* Nav header */}
      <div
        className="flex items-center justify-between px-5 pt-12 pb-4 shrink-0"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <button
          onClick={() => navigate("/cliente/dashboard")}
          className="flex items-center gap-1.5 cursor-pointer"
          style={{ background: "none", border: "none", color: "var(--primary)", fontSize: "0.85rem", fontWeight: 500, padding: 0 }}
        >
          <ArrowLeft size={16} /> Voltar para Serviços
        </button>
        {services.length > 0 && (
          <span style={{ color: "var(--muted-foreground)", fontSize: "0.75rem" }}>
            {services.length} serviço{services.length > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-7">

        {/* Step 2: Barber */}
        <section>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: "var(--primary)", color: "#fff", fontSize: "0.65rem", fontWeight: 700 }}>2</span>
            <h2 style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 700 }}>Escolha o Barbeiro</h2>
          </div>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", marginBottom: "1rem" }}>
            Selecione o profissional de sua preferência
          </p>

          <div className="flex flex-col gap-2.5">
            {barbers.map((b) => {
              const isSelected = selectedBarber === b.id;
              return (
                <button key={b.id}
                  onClick={() => { setSelectedBarber(b.id); setSelectedTime(null); }}
                  className="w-full text-left rounded-2xl p-3.5 cursor-pointer transition-all duration-200 flex items-center gap-3"
                  style={{
                    backgroundColor: isSelected ? "rgba(16,185,129,0.07)" : "var(--card)",
                    border: isSelected ? "1.5px solid #10B981" : "1.5px solid var(--border)",
                  }}
                >
                  <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: b.color, color: "#fff", fontSize: "1rem", fontWeight: 700 }}>
                    {b.initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 600 }}>{b.name}</p>
                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.72rem", marginBottom: "4px" }}>{b.specialty}</p>
                    <StarRating rating={b.rating} />
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: "#10B981" }}>
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5L4 7L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <Separator style={{ backgroundColor: "var(--border)" }} />

        {/* Step 3: Date & Time */}
        <section>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: "var(--primary)", color: "#fff", fontSize: "0.65rem", fontWeight: 700 }}>3</span>
            <h2 style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 700 }}>Selecione o Horário</h2>
          </div>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.78rem", marginBottom: "1rem" }}>
            Duração estimada: {totalDuration} minutos
          </p>

          {/* Day toggle row */}
          <div className="flex items-center gap-2 mb-4">
            <div
              className="flex flex-1 rounded-xl p-1"
              style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
            >
              {([0, 1] as const).map((offset) => {
                const d = addDays(today, offset);
                const isActive = isToday(d) ? isToday(selectedDate) : isTomorrow(selectedDate);
                return (
                  <button
                    key={offset}
                    onClick={() => handleDayTab(offset)}
                    className="flex-1 py-2 rounded-lg cursor-pointer transition-all duration-200"
                    style={{
                      backgroundColor: isActive ? "#10B981" : "transparent",
                      color: isActive ? "#fff" : "var(--muted-foreground)",
                      border: "none",
                      fontSize: "0.85rem",
                      fontWeight: isActive ? 600 : 400,
                      boxShadow: isActive ? "0 2px 8px rgba(16,185,129,0.3)" : "none",
                    }}
                  >
                    {offset === 0 ? "Hoje" : "Amanhã"}
                  </button>
                );
              })}
            </div>

            {/* Calendar icon button */}
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className="flex items-center justify-center rounded-xl cursor-pointer transition-all duration-200"
              style={{
                width: "42px",
                height: "42px",
                backgroundColor: showCalendar ? "rgba(16,185,129,0.15)" : "var(--card)",
                border: showCalendar ? "1.5px solid #10B981" : "1.5px solid var(--border)",
                color: showCalendar ? "#10B981" : "var(--muted-foreground)",
                flexShrink: 0,
              }}
              title="Escolher outra data"
            >
              <CalendarIcon size={17} />
            </button>
          </div>

          {/* Selected date label when custom */}
          {!isToday(selectedDate) && !isTomorrow(selectedDate) && (
            <div
              className="flex items-center justify-between rounded-xl px-4 py-2.5 mb-3"
              style={{ backgroundColor: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)" }}
            >
              <div className="flex items-center gap-2">
                <CalendarIcon size={14} style={{ color: "#10B981" }} />
                <span style={{ color: "var(--foreground)", fontSize: "0.82rem", fontWeight: 500 }}>
                  {format(selectedDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                </span>
              </div>
              <button
                onClick={() => { setSelectedDate(today); setSelectedTime(null); }}
                style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer", padding: 0 }}
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Inline calendar dropdown */}
          {showCalendar && (
            <div
              className="rounded-2xl mb-4 overflow-hidden"
              style={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
              }}
            >
              <div className="px-4 pt-3 pb-1 flex items-center justify-between">
                <p style={{ color: "var(--foreground)", fontSize: "0.82rem", fontWeight: 600 }}>
                  Escolher data
                </p>
                <button
                  onClick={() => setShowCalendar(false)}
                  style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}
                >
                  <X size={15} />
                </button>
              </div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                disabled={{ before: today }}
                locale={ptBR}
                className="text-foreground"
                classNames={{
                  months: "flex flex-col",
                  month: "space-y-2",
                  caption: "flex justify-center pt-1 relative items-center",
                  caption_label: "text-sm font-medium",
                  nav: "space-x-1 flex items-center",
                  nav_button: "h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100",
                  nav_button_previous: "absolute left-1",
                  nav_button_next: "absolute right-1",
                  table: "w-full border-collapse space-y-1",
                  head_row: "flex",
                  head_cell: "rounded-md w-9 font-normal text-[0.7rem] text-muted-foreground",
                  row: "flex w-full mt-1",
                  cell: "h-9 w-9 text-center text-sm p-0 relative",
                  day: "h-9 w-9 p-0 font-normal rounded-full hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors",
                  day_selected: "bg-primary text-primary-foreground hover:bg-primary rounded-full",
                  day_today: "border border-primary text-primary rounded-full",
                  day_outside: "opacity-30",
                  day_disabled: "opacity-20 cursor-not-allowed",
                  day_hidden: "invisible",
                }}
              />
            </div>
          )}

          {/* Time slots dinâmicos (Grade de 30 em 30 min) */}
          {isWorkingDay ? (
            <>
              <div className="grid grid-cols-4 gap-2">
                {daySlots.map(({ time, disabled }) => {
                  const isSelected = selectedTime === time;
                  return (
                    <button
                      key={time}
                      onClick={() => !disabled && setSelectedTime(time)}
                      disabled={disabled}
                      className="py-2.5 rounded-xl transition-all duration-200"
                      style={{
                        backgroundColor: isSelected ? "#10B981" : disabled ? "var(--secondary)" : "var(--card)",
                        color: isSelected ? "#fff" : disabled ? "var(--muted-foreground)" : "var(--foreground)",
                        border: isSelected ? "1.5px solid #10B981" : "1.5px solid var(--border)",
                        fontSize: "0.8rem",
                        fontWeight: isSelected ? 600 : 400,
                        cursor: disabled ? "not-allowed" : "pointer",
                        opacity: disabled ? 0.32 : 1,
                        boxShadow: isSelected ? "0 2px 10px rgba(16,185,129,0.3)" : "none",
                        textDecoration: disabled ? "line-through" : "none",
                      }}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>

              {daySlots.length === 0 && (
                <div className="py-6 text-center rounded-xl bg-secondary/50 border border-border">
                  <p className="text-muted-foreground text-sm font-medium">Todos os horários estão ocupados.</p>
                </div>
              )}

              <div className="flex items-center gap-4 mt-4 justify-center">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#10B981" }} />
                  <span style={{ color: "var(--muted-foreground)", fontSize: "0.68rem" }}>Selecionado</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full opacity-40" style={{ backgroundColor: "var(--secondary)" }} />
                  <span style={{ color: "var(--muted-foreground)", fontSize: "0.68rem" }}>Ocupado/Inválido</span>
                </div>
              </div>
            </>
          ) : (
            <div className="py-8 text-center rounded-2xl border border-border" style={{ backgroundColor: "var(--card)" }}>
              <p style={{ color: "var(--foreground)", fontSize: "0.85rem", fontWeight: 600 }}>Barbeiro Indisponível</p>
              <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginTop: "4px" }}>
                Este profissional não atende neste dia da semana.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Sticky footer */}
      <div
        className="shrink-0 px-5 py-4"
        style={{ backgroundColor: "var(--card)", borderTop: "1px solid var(--border)" }}
      >
        <div className="mb-3">
          {summaryLabel ? (
            <div>
              <p style={{ color: "var(--foreground)", fontSize: "0.8rem", fontWeight: 500, marginBottom: "2px" }}>
                {summaryLabel}
              </p>
              <p style={{ color: "#10B981", fontSize: "0.82rem", fontWeight: 700 }}>
                Total: {totalNum.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </p>
            </div>
          ) : (
            <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>
              Selecione barbeiro e horário para continuar
            </p>
          )}
        </div>
        <button
          onClick={handleConfirm}
          disabled={!isReady || booking}
          className="w-full rounded-xl py-3.5 transition-all duration-200 active:scale-[0.98]"
          style={{
            backgroundColor: isReady ? "var(--primary)" : "var(--secondary)",
            color: isReady ? "#fff" : "var(--muted-foreground)",
            border: "none",
            fontSize: "0.95rem",
            fontWeight: 600,
            cursor: isReady ? "pointer" : "not-allowed",
            opacity: isReady ? 1 : 0.45,
            boxShadow: isReady ? "0 4px 18px rgba(16,185,129,0.32)" : "none",
          }}
        >
          {booking ? "Gravando horário..." : "Confirmar Agendamento"}
        </button>
      </div>
    </div>
  );
}