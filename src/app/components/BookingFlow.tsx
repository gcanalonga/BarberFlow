import { useState } from "react";
import { ArrowLeft, Star } from "lucide-react";

interface Barber {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  color: string;
  initial: string;
}

interface TimeSlot {
  time: string;
  disabled?: boolean;
}

const BARBERS: Barber[] = [
  { id: "yuri", name: "Yuri", specialty: "Corte + Degradê", rating: 4.9, color: "#6366F1", initial: "Y" },
  { id: "lucas", name: "Lucas", specialty: "Barba & Bigode", rating: 4.7, color: "#F59E0B", initial: "L" },
  { id: "pedro", name: "Pedro", specialty: "Coloração & Corte", rating: 4.8, color: "#8B5CF6", initial: "P" },
];

const TIME_SLOTS: TimeSlot[] = [
  { time: "09:00" },
  { time: "10:00" },
  { time: "11:00", disabled: true },
  { time: "13:00" },
  { time: "14:00", disabled: true },
  { time: "15:00" },
  { time: "16:00" },
  { time: "17:00" },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={11}
          fill={i <= Math.round(rating) ? "#F59E0B" : "none"}
          stroke={i <= Math.round(rating) ? "#F59E0B" : "#64748B"}
        />
      ))}
      <span style={{ color: "var(--muted-foreground)", fontSize: "0.7rem", marginLeft: "3px" }}>
        {rating}
      </span>
    </div>
  );
}

export function BookingFlow() {
  const [selectedBarber, setSelectedBarber] = useState<string | null>("yuri");
  const [selectedTime, setSelectedTime] = useState<string | null>("10:00");
  const [activeDay, setActiveDay] = useState<"hoje" | "amanha">("hoje");

  const barber = BARBERS.find((b) => b.id === selectedBarber);
  const isReady = selectedBarber && selectedTime;

  return (
    <div
      className="w-full h-full flex flex-col"
      style={{ backgroundColor: "var(--background)", fontFamily: "var(--font-family)" }}
    >
      {/* Nav header */}
      <div
        className="flex items-center gap-2 px-5 pt-10 pb-4 shrink-0"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <button
          className="flex items-center gap-1.5 cursor-pointer transition-colors duration-150"
          style={{ background: "none", border: "none", color: "var(--primary)", fontSize: "0.8rem", fontWeight: 500, padding: 0 }}
        >
          <ArrowLeft size={15} />
          Voltar para Serviços
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">

        {/* Step 2: Barber Selection */}
        <section>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: "var(--primary)", color: "#fff", fontSize: "0.65rem", fontWeight: 700 }}
            >
              2
            </span>
            <h3 style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 600 }}>
              Escolha o Barbeiro
            </h3>
          </div>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginBottom: "1rem" }}>
            Selecione o profissional de sua preferência
          </p>

          <div className="flex flex-col gap-2.5">
            {BARBERS.map((b) => {
              const isSelected = selectedBarber === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedBarber(b.id)}
                  className="w-full text-left rounded-2xl p-3.5 cursor-pointer transition-all duration-200 flex items-center gap-3"
                  style={{
                    backgroundColor: isSelected ? "rgba(16,185,129,0.07)" : "var(--card)",
                    border: isSelected ? "1.5px solid #10B981" : "1.5px solid var(--border)",
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: b.color, color: "#fff", fontSize: "1rem", fontWeight: 700 }}
                  >
                    {b.initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p style={{ color: "var(--foreground)", fontSize: "0.875rem", fontWeight: 600 }}>
                      {b.name}
                    </p>
                    <p style={{ color: "var(--muted-foreground)", fontSize: "0.72rem", marginBottom: "4px" }}>
                      {b.specialty}
                    </p>
                    <StarRating rating={b.rating} />
                  </div>
                  {isSelected && (
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: "#10B981" }}
                    >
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

        {/* Step 3: Date & Time */}
        <section>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: "var(--primary)", color: "#fff", fontSize: "0.65rem", fontWeight: 700 }}
            >
              3
            </span>
            <h3 style={{ color: "var(--foreground)", fontSize: "0.95rem", fontWeight: 600 }}>
              Selecione o Horário
            </h3>
          </div>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.75rem", marginBottom: "1rem" }}>
            Escolha o dia e o horário disponível
          </p>

          {/* Day tabs */}
          <div
            className="flex rounded-xl p-1 mb-4"
            style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
          >
            {(["hoje", "amanha"] as const).map((day) => (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                className="flex-1 py-2 rounded-lg cursor-pointer transition-all duration-200"
                style={{
                  backgroundColor: activeDay === day ? "#10B981" : "transparent",
                  color: activeDay === day ? "#fff" : "var(--muted-foreground)",
                  border: "none",
                  fontSize: "0.82rem",
                  fontWeight: activeDay === day ? 600 : 400,
                  boxShadow: activeDay === day ? "0 2px 8px rgba(16,185,129,0.3)" : "none",
                }}
              >
                {day === "hoje" ? "Hoje" : "Amanhã"}
              </button>
            ))}
          </div>

          {/* Time grid */}
          <div className="grid grid-cols-3 gap-2">
            {TIME_SLOTS.map((slot) => {
              const isSelected = selectedTime === slot.time;
              const isDisabled = !!slot.disabled;
              return (
                <button
                  key={slot.time}
                  onClick={() => !isDisabled && setSelectedTime(slot.time)}
                  disabled={isDisabled}
                  className="py-2.5 rounded-xl transition-all duration-200"
                  style={{
                    backgroundColor: isSelected
                      ? "#10B981"
                      : isDisabled
                      ? "var(--secondary)"
                      : "var(--card)",
                    color: isSelected
                      ? "#fff"
                      : isDisabled
                      ? "var(--muted-foreground)"
                      : "var(--foreground)",
                    border: isSelected
                      ? "1.5px solid #10B981"
                      : "1.5px solid var(--border)",
                    fontSize: "0.82rem",
                    fontWeight: isSelected ? 600 : 400,
                    cursor: isDisabled ? "not-allowed" : "pointer",
                    opacity: isDisabled ? 0.35 : 1,
                    boxShadow: isSelected ? "0 2px 10px rgba(16,185,129,0.3)" : "none",
                    textDecoration: isDisabled ? "line-through" : "none",
                  }}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#10B981" }} />
              <span style={{ color: "var(--muted-foreground)", fontSize: "0.68rem" }}>Selecionado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--secondary)", opacity: 0.5 }} />
              <span style={{ color: "var(--muted-foreground)", fontSize: "0.68rem" }}>Ocupado</span>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Footer */}
      <div
        className="shrink-0 px-5 py-4"
        style={{ backgroundColor: "var(--card)", borderTop: "1px solid var(--border)" }}
      >
        <div className="flex items-center justify-between mb-3">
          {isReady && barber ? (
            <p style={{ color: "var(--foreground)", fontSize: "0.8rem", fontWeight: 500 }}>
              Cabelo com <span style={{ color: "#10B981" }}>{barber.name}</span>
              {selectedTime && (
                <span style={{ color: "var(--muted-foreground)" }}> · {selectedTime}</span>
              )}
              <span style={{ color: "var(--muted-foreground)" }}> · R$ 40,00</span>
            </p>
          ) : (
            <p style={{ color: "var(--muted-foreground)", fontSize: "0.8rem" }}>
              Selecione barbeiro e horário
            </p>
          )}
        </div>
        <button
          disabled={!isReady}
          className="w-full rounded-xl py-3 transition-all duration-200"
          style={{
            backgroundColor: isReady ? "var(--primary)" : "var(--secondary)",
            color: isReady ? "#fff" : "var(--muted-foreground)",
            border: "none",
            fontSize: "0.9rem",
            fontWeight: 600,
            cursor: isReady ? "pointer" : "not-allowed",
            opacity: isReady ? 1 : 0.5,
            boxShadow: isReady ? "0 4px 16px rgba(16,185,129,0.3)" : "none",
          }}
        >
          Confirmar Agendamento
        </button>
      </div>
    </div>
  );
}
