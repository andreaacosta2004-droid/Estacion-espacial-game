import { useState, useEffect, useCallback } from "react";

const ITEMS = [
  { id: 1, name: "Batería Alpha", icon: "⚡", location: "Sector A - Laboratorio", found: false, color: "#00f5ff" },
  { id: 2, name: "Batería Beta", icon: "🔋", location: "Sector B - Almacén", found: false, color: "#00f5ff" },
  { id: 3, name: "Batería Gamma", icon: "⚡", location: "Sector C - Reactor", found: false, color: "#00f5ff" },
  { id: 4, name: "Núcleo de Energía", icon: "💠", location: "Sector D - Comando", found: false, color: "#ff6b35" },
];

const ROOMS = [
  { id: "A", name: "Laboratorio", desc: "Equipos de investigación y análisis de muestras", icon: "🔬", hasItem: 1, danger: 0 },
  { id: "B", name: "Almacén", desc: "Suministros y cajas de carga selladas", icon: "📦", hasItem: 2, danger: 1 },
  { id: "C", name: "Reactor", desc: "Núcleo de energía de la estación — zona de peligro", icon: "☢️", hasItem: 3, danger: 2 },
  { id: "D", name: "Comando Central", desc: "Control maestro — coloca aquí los ítems recolectados", icon: "🛸", hasItem: 4, danger: 1 },
  { id: "E", name: "Hangar", desc: "Nave de escape — bloqueada hasta activar el sistema", icon: "🚀", hasItem: null, danger: 0 },
];

const LOGS = [
  "SISTEMA: Estación Alpha-7 en modo emergencia.",
  "SISTEMA: Detectadas 4 fuentes de energía dispersas.",
  "SISTEMA: Recupera las baterías para restaurar energía.",
  "SISTEMA: Diríjete al Comando Central para activar la salida.",
  "ADVERTENCIA: Sensores de movimiento activos en Sector C.",
];

export default function SpaceStationUI() {
  const [items, setItems] = useState(ITEMS);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [gameState, setGameState] = useState("map"); // map | room | command | win
  const [log, setLog] = useState([LOGS[0], LOGS[1]]);
  const [health, setHealth] = useState(100);
  const [oxygen, setOxygen] = useState(100);
  const [activating, setActivating] = useState(false);
  const [scanActive, setScanActive] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  const foundCount = items.filter(i => i.found).length;
  const allFound = foundCount === items.length;

  useEffect(() => {
    const t = setInterval(() => setTimeElapsed(p => p + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (gameState !== "win") {
      const t = setInterval(() => {
        setOxygen(o => Math.max(0, o - 0.08));
      }, 1000);
      return () => clearInterval(t);
    }
  }, [gameState]);

  const addLog = useCallback((msg) => {
    setLog(prev => [...prev.slice(-6), msg]);
  }, []);

  const enterRoom = (room) => {
    setCurrentRoom(room);
    setGameState("room");
    if (room.danger > 0) {
      const dmg = room.danger * 8;
      setHealth(h => Math.max(0, h - dmg));
      addLog(`⚠️ RADIACIÓN detectada en Sector ${room.id}. Daño: -${dmg} HP`);
    } else {
      addLog(`➜ Entrando a ${room.name}...`);
    }
  };

  const collectItem = (room) => {
    setItems(prev => prev.map(i => i.id === room.hasItem ? { ...i, found: true } : i));
    const item = items.find(i => i.id === room.hasItem);
    addLog(`✅ ${item.name} recuperada en Sector ${room.id}`);
    setScanActive(true);
    setTimeout(() => setScanActive(false), 1200);
  };

  const activateSystem = () => {
    if (!allFound) return;
    setActivating(true);
    addLog("🔌 Iniciando secuencia de energía...");
    setTimeout(() => {
      addLog("⚡ Sistemas restaurados. Puerta de hangar desbloqueada.");
      setGameState("win");
    }, 2500);
  };

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020b18",
      fontFamily: "'Courier New', monospace",
      color: "#c8e8ff",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Starfield */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        {Array.from({ length: 60 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${(i * 37 + i * i * 3) % 100}%`,
            top: `${(i * 53 + i * 7) % 100}%`,
            width: i % 5 === 0 ? 2 : 1,
            height: i % 5 === 0 ? 2 : 1,
            background: "#ffffff",
            borderRadius: "50%",
            opacity: 0.2 + (i % 3) * 0.2,
            animation: `twinkle ${2 + (i % 3)}s ease-in-out infinite`,
            animationDelay: `${(i * 0.3) % 3}s`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes twinkle { 0%,100%{opacity:0.2} 50%{opacity:0.9} }
        @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(0.97)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes glow { 0%,100%{box-shadow:0 0 8px #00f5ff44} 50%{box-shadow:0 0 24px #00f5ffaa,0 0 48px #00f5ff44} }
        @keyframes flicker { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.3} 94%{opacity:1} 97%{opacity:0.7} 98%{opacity:1} }
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scanPulse { 0%{opacity:0;transform:scale(0.8)} 50%{opacity:1;transform:scale(1.05)} 100%{opacity:0;transform:scale(1.2)} }
        @keyframes openDoor { 0%{transform:scaleY(1)} 100%{transform:scaleY(0)} }
        @keyframes winGlow { 0%,100%{text-shadow:0 0 10px #00f5ff} 50%{text-shadow:0 0 40px #00f5ff,0 0 80px #00f5ff77} }
      `}</style>

      {/* Scanline overlay */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none",
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,245,255,0.015) 2px, rgba(0,245,255,0.015) 4px)",
      }} />

      <div style={{ position: "relative", zIndex: 2, maxWidth: 900, margin: "0 auto", padding: "20px 16px" }}>

        {/* HUD Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          borderBottom: "1px solid #00f5ff33", paddingBottom: 12, marginBottom: 20,
          animation: "flicker 8s infinite",
        }}>
          <div>
            <div style={{ fontSize: 10, color: "#00f5ff88", letterSpacing: 4, marginBottom: 2 }}>ESTACIÓN ESPACIAL</div>
            <div style={{ fontSize: 22, fontWeight: "bold", color: "#00f5ff", letterSpacing: 2, textShadow: "0 0 20px #00f5ff66" }}>ALPHA-7</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 10, color: "#ff6b3588", letterSpacing: 3 }}>TIEMPO MISIÓN</div>
            <div style={{ fontSize: 20, color: "#ff6b35", fontWeight: "bold", fontVariantNumeric: "tabular-nums" }}>{formatTime(timeElapsed)}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "#00f5ff88", letterSpacing: 3, marginBottom: 4 }}>ÍTEMS {foundCount}/{items.length}</div>
            <div style={{ display: "flex", gap: 6 }}>
              {items.map(item => (
                <div key={item.id} style={{
                  width: 12, height: 12, borderRadius: 2,
                  background: item.found ? "#00f5ff" : "#00f5ff22",
                  border: "1px solid #00f5ff44",
                  boxShadow: item.found ? "0 0 8px #00f5ff" : "none",
                  transition: "all 0.4s",
                }} />
              ))}
            </div>
          </div>
        </div>

        {/* Status Bars */}
        <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
          {[
            { label: "INTEGRIDAD", value: health, color: health > 50 ? "#00ff88" : health > 25 ? "#ffcc00" : "#ff4444", icon: "💗" },
            { label: "OXÍGENO", value: oxygen, color: oxygen > 40 ? "#00aaff" : oxygen > 20 ? "#ffcc00" : "#ff4444", icon: "💨" },
          ].map(bar => (
            <div key={bar.label} style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, letterSpacing: 3, color: "#c8e8ff66", marginBottom: 4 }}>
                <span>{bar.icon} {bar.label}</span>
                <span>{Math.round(bar.value)}%</span>
              </div>
              <div style={{ height: 6, background: "#ffffff0f", borderRadius: 3, overflow: "hidden", border: "1px solid #ffffff15" }}>
                <div style={{
                  height: "100%", width: `${bar.value}%`, background: bar.color,
                  borderRadius: 3, boxShadow: `0 0 10px ${bar.color}88`,
                  transition: "width 0.5s, background 0.5s",
                }} />
              </div>
            </div>
          ))}
        </div>

        {/* WIN SCREEN */}
        {gameState === "win" && (
          <div style={{
            textAlign: "center", padding: "60px 20px",
            animation: "slideUp 0.6s ease-out",
          }}>
            <div style={{ fontSize: 60, marginBottom: 20 }}>🚀</div>
            <div style={{ fontSize: 32, fontWeight: "bold", color: "#00f5ff", letterSpacing: 4, animation: "winGlow 2s infinite", marginBottom: 12 }}>
              MISIÓN COMPLETADA
            </div>
            <div style={{ color: "#c8e8ff88", fontSize: 13, letterSpacing: 2, marginBottom: 8 }}>Nave de escape activada. Todos los sistemas en línea.</div>
            <div style={{ color: "#ff6b35", fontSize: 13, letterSpacing: 2 }}>Tiempo final: {formatTime(timeElapsed)}</div>
            <div style={{ marginTop: 40, padding: "20px", border: "1px solid #00f5ff33", borderRadius: 8, background: "#00f5ff08" }}>
              <div style={{ fontSize: 11, color: "#00f5ff88", letterSpacing: 3, marginBottom: 12 }}>RESUMEN DE MISIÓN</div>
              {items.map(item => (
                <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: "1px solid #ffffff08" }}>
                  <span>{item.icon}</span>
                  <span style={{ flex: 1, fontSize: 12, color: "#c8e8ffcc" }}>{item.name}</span>
                  <span style={{ fontSize: 11, color: "#00ff88", letterSpacing: 2 }}>✓ RECUPERADA</span>
                </div>
              ))}
            </div>
            <button onClick={() => { setItems(ITEMS); setGameState("map"); setHealth(100); setOxygen(100); setTimeElapsed(0); setLog([LOGS[0]]); }}
              style={{ marginTop: 30, padding: "12px 32px", background: "transparent", border: "1px solid #00f5ff", color: "#00f5ff", fontFamily: "inherit", fontSize: 13, letterSpacing: 3, cursor: "pointer", borderRadius: 4, transition: "all 0.2s" }}
              onMouseEnter={e => e.target.style.background = "#00f5ff22"}
              onMouseLeave={e => e.target.style.background = "transparent"}
            >↺ REINICIAR MISIÓN</button>
          </div>
        )}

        {/* MAP VIEW */}
        {gameState === "map" && (
          <div style={{ animation: "slideUp 0.4s ease-out" }}>
            <div style={{ fontSize: 10, color: "#00f5ff88", letterSpacing: 4, marginBottom: 14 }}>▶ MAPA DE ESTACIÓN — SELECCIONA SECTOR</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
              {ROOMS.map(room => {
                const roomItem = items.find(i => i.id === room.hasItem);
                const itemFound = roomItem?.found ?? true;
                const isHangar = room.id === "E";
                const locked = isHangar && !allFound;
                return (
                  <button key={room.id} onClick={() => !locked && enterRoom(room)}
                    disabled={locked}
                    style={{
                      background: locked ? "#ffffff04" : "#ffffff07",
                      border: `1px solid ${locked ? "#ffffff15" : room.danger === 2 ? "#ff444433" : "#00f5ff22"}`,
                      borderRadius: 8, padding: "16px 12px", cursor: locked ? "not-allowed" : "pointer",
                      textAlign: "left", transition: "all 0.2s", color: "#c8e8ff",
                      animation: !locked && !itemFound ? "glow 2s infinite" : "none",
                      opacity: locked ? 0.4 : 1,
                    }}
                    onMouseEnter={e => { if (!locked) e.currentTarget.style.background = "#00f5ff12"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = locked ? "#ffffff04" : "#ffffff07"; }}
                  >
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{room.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: "bold", letterSpacing: 2, marginBottom: 4, color: locked ? "#666" : "#fff" }}>SECTOR {room.id}</div>
                    <div style={{ fontSize: 13, fontWeight: "bold", marginBottom: 6, color: locked ? "#555" : "#c8e8ff" }}>{room.name}</div>
                    <div style={{ fontSize: 10, color: "#c8e8ff55", lineHeight: 1.5, marginBottom: 8 }}>{room.desc}</div>
                    {room.danger > 0 && (
                      <div style={{ fontSize: 9, color: room.danger === 2 ? "#ff4444" : "#ffcc00", letterSpacing: 2 }}>
                        {"⚠".repeat(room.danger)} PELIGRO {room.danger === 2 ? "ALTO" : "MEDIO"}
                      </div>
                    )}
                    {roomItem && (
                      <div style={{ marginTop: 8, fontSize: 10, letterSpacing: 1, color: itemFound ? "#00ff8888" : "#00f5ffcc" }}>
                        {itemFound ? "✓ Ítem recuperado" : `⚡ ${roomItem.name}`}
                      </div>
                    )}
                    {locked && <div style={{ fontSize: 9, color: "#ff444488", letterSpacing: 2, marginTop: 6 }}>🔒 BLOQUEADO</div>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ROOM VIEW */}
        {gameState === "room" && currentRoom && (
          <div style={{ animation: "slideUp 0.3s ease-out" }}>
            {/* Scan effect */}
            {scanActive && (
              <div style={{
                position: "fixed", inset: 0, zIndex: 50, pointerEvents: "none",
                background: "radial-gradient(ellipse at center, #00f5ff22 0%, transparent 70%)",
                animation: "scanPulse 1.2s ease-out forwards",
              }} />
            )}

            <button onClick={() => setGameState("map")} style={{
              background: "transparent", border: "1px solid #ffffff22", color: "#c8e8ff88",
              fontFamily: "inherit", fontSize: 11, letterSpacing: 3, cursor: "pointer",
              padding: "6px 14px", borderRadius: 4, marginBottom: 20, transition: "all 0.2s",
            }}
              onMouseEnter={e => e.target.style.borderColor = "#00f5ff88"}
              onMouseLeave={e => e.target.style.borderColor = "#ffffff22"}
            >← VOLVER AL MAPA</button>

            <div style={{
              border: `1px solid ${currentRoom.danger === 2 ? "#ff444444" : "#00f5ff33"}`,
              borderRadius: 12, padding: 24, background: "#ffffff05",
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 24 }}>
                <div style={{ fontSize: 48 }}>{currentRoom.icon}</div>
                <div>
                  <div style={{ fontSize: 10, color: "#00f5ff88", letterSpacing: 4 }}>SECTOR {currentRoom.id}</div>
                  <div style={{ fontSize: 26, fontWeight: "bold", color: "#fff", letterSpacing: 2 }}>{currentRoom.name}</div>
                  <div style={{ fontSize: 13, color: "#c8e8ff66", marginTop: 4 }}>{currentRoom.desc}</div>
                </div>
              </div>

              {currentRoom.danger > 0 && (
                <div style={{
                  background: currentRoom.danger === 2 ? "#ff444411" : "#ffcc0011",
                  border: `1px solid ${currentRoom.danger === 2 ? "#ff444444" : "#ffcc0044"}`,
                  borderRadius: 6, padding: "10px 14px", marginBottom: 20, fontSize: 11,
                  color: currentRoom.danger === 2 ? "#ff7777" : "#ffcc77", letterSpacing: 2,
                }}>
                  {"⚠ ".repeat(currentRoom.danger)}ZONA DE PELIGRO — Exposición causa daño al traje
                </div>
              )}

              {/* Item in room */}
              {currentRoom.hasItem && (() => {
                const item = items.find(i => i.id === currentRoom.hasItem);
                return (
                  <div style={{
                    border: `1px solid ${item.found ? "#00ff8833" : "#00f5ff55"}`,
                    borderRadius: 8, padding: 16, marginBottom: 16,
                    background: item.found ? "#00ff8808" : "#00f5ff0a",
                    animation: item.found ? "none" : "glow 2s infinite",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ fontSize: 32 }}>{item.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: "bold", color: item.found ? "#00ff88" : "#00f5ff", letterSpacing: 2 }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: "#c8e8ff44", marginTop: 2 }}>{item.location}</div>
                      </div>
                      {item.found
                        ? <div style={{ fontSize: 20, color: "#00ff88" }}>✓</div>
                        : (
                          <button onClick={() => collectItem(currentRoom)} style={{
                            background: "transparent", border: "1px solid #00f5ff",
                            color: "#00f5ff", fontFamily: "inherit", fontSize: 11, letterSpacing: 3,
                            cursor: "pointer", padding: "8px 18px", borderRadius: 4, transition: "all 0.2s",
                          }}
                            onMouseEnter={e => e.target.style.background = "#00f5ff22"}
                            onMouseLeave={e => e.target.style.background = "transparent"}
                          >RECOGER</button>
                        )}
                    </div>
                  </div>
                );
              })()}

              {/* Command room: activate */}
              {currentRoom.id === "D" && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 10, color: "#ff6b3588", letterSpacing: 3, marginBottom: 12 }}>
                    PANEL DE CONTROL — {allFound ? "TODOS LOS ÍTEMS LISTOS" : `Faltan ${items.length - foundCount} ítem(s)`}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                    {items.map(item => (
                      <div key={item.id} style={{
                        flex: 1, padding: 10, borderRadius: 6, textAlign: "center",
                        background: item.found ? "#00f5ff0f" : "#ffffff05",
                        border: `1px solid ${item.found ? "#00f5ff33" : "#ffffff11"}`,
                        transition: "all 0.4s",
                      }}>
                        <div style={{ fontSize: 20 }}>{item.icon}</div>
                        <div style={{ fontSize: 8, color: item.found ? "#00f5ffcc" : "#ffffff33", marginTop: 4, letterSpacing: 1 }}>{item.found ? "✓" : "—"}</div>
                      </div>
                    ))}
                  </div>
                  <button onClick={activateSystem} disabled={!allFound || activating}
                    style={{
                      width: "100%", padding: "14px", background: allFound ? "#00f5ff15" : "transparent",
                      border: `1px solid ${allFound ? "#00f5ff" : "#ffffff22"}`,
                      color: allFound ? "#00f5ff" : "#ffffff33", fontFamily: "inherit",
                      fontSize: 13, letterSpacing: 4, cursor: allFound ? "pointer" : "not-allowed",
                      borderRadius: 6, transition: "all 0.3s",
                      animation: allFound ? "glow 2s infinite" : "none",
                    }}
                    onMouseEnter={e => { if (allFound) e.target.style.background = "#00f5ff25"; }}
                    onMouseLeave={e => { if (allFound) e.target.style.background = "#00f5ff15"; }}
                  >
                    {activating ? "⚡ ACTIVANDO SISTEMA..." : allFound ? "⚡ ACTIVAR SISTEMA DE SALIDA" : "🔒 SISTEMA BLOQUEADO"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Activity Log */}
        <div style={{ marginTop: 20, border: "1px solid #00f5ff15", borderRadius: 6, padding: 12 }}>
          <div style={{ fontSize: 9, color: "#00f5ff44", letterSpacing: 4, marginBottom: 8 }}>■ REGISTRO DE ACTIVIDAD</div>
          {log.slice(-4).reverse().map((entry, i) => (
            <div key={i} style={{
              fontSize: 11, color: i === 0 ? "#c8e8ffcc" : "#c8e8ff44",
              padding: "3px 0", borderBottom: "1px solid #ffffff05",
              transition: "all 0.3s",
            }}>{entry}</div>
          ))}
        </div>

        {/* Inventory strip */}
        <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ fontSize: 9, color: "#00f5ff44", letterSpacing: 3, marginRight: 4 }}>INVENTARIO</div>
          {items.map(item => (
            <div key={item.id} style={{
              padding: "5px 10px", borderRadius: 4, fontSize: 11,
              background: item.found ? "#00f5ff0f" : "#ffffff05",
              border: `1px solid ${item.found ? "#00f5ff44" : "#ffffff0f"}`,
              color: item.found ? "#00f5ffcc" : "#ffffff22",
              display: "flex", alignItems: "center", gap: 5, transition: "all 0.4s",
            }}>
              <span>{item.icon}</span>
              <span style={{ fontSize: 9, letterSpacing: 1 }}>{item.name}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
