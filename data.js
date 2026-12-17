/* Mi Taller — datos base, copiados del plan y del modelo.
   Todo es editable desde la app; estos son solo los valores de arranque. */
window.MT = window.MT || {};

MT.VERSION = "1.0.0";

MT.TASK_PHASES = ["Semana 1", "Semana 1-2", "Semana 2", "Semana 3-4", "Semana 5-8", "Semana 9-12"];

MT.DEFAULT_TASKS = [
  { id: "t1", phase: "Semana 1", title: "Ir al GAD y consultar uso de suelo", detail: "Pregunta si tu local permite taller mecánico. Pide la lista de requisitos: patente, funcionamiento, bomberos y residuos. No compres herramientas antes." },
  { id: "t2", phase: "Semana 1", title: "Elegir el nombre del taller", detail: "Evita “Servicio Motorizado Andrés”: ya existe un competidor con ese nombre. Verifica Google, Facebook y SRI." },
  { id: "t3", phase: "Semana 1", title: "Registrar RUC/RIMPE", detail: "Actividad de mantenimiento y reparación de motos (referencia G454003). Abre una cuenta bancaria a tu nombre." },
  { id: "t4", phase: "Semana 1", title: "Visitar 5 competidores", detail: "Pide precios de aceite, frenos y afinación; tiempo de espera, garantía y horario. Anótalo en Mercado." },
  { id: "t5", phase: "Semana 1-2", title: "Entrevistar 15 dueños de moto", detail: "Mototaxis, repartidores, estudiantes y pescadores. Pregunta dónde llevan la moto y cuánto pagan." },
  { id: "t6", phase: "Semana 2", title: "Cotizar herramientas", detail: "Elevador, compresor, torquímetro y escáner. Revisa lo que ya tienes. No compres de más." },
  { id: "t7", phase: "Semana 2", title: "Conseguir un mentor", detail: "Un técnico que te enseñe electricidad e inyección durante 1–2 meses." },
  { id: "t8", phase: "Semana 2", title: "Armar tu lista de precios", detail: "Mano de obra y repuestos por separado. Define tu garantía por escrito." },
  { id: "t9", phase: "Semana 3-4", title: "Lanzar servicio móvil", detail: "Cambio de aceite, batería, frenos y diagnóstico. Empieza a cobrar mientras sale el permiso." },
  { id: "t10", phase: "Semana 3-4", title: "Hacer 10–20 servicios reales", detail: "Cobra y registra cada servicio en el piloto. No solo a familiares." },
  { id: "t11", phase: "Semana 3-4", title: "Publicar fotos antes/después", detail: "Tu restauración es tu mejor marketing. Súbela a WhatsApp, Facebook y Google Maps." },
  { id: "t12", phase: "Semana 5-8", title: "Llegar a 30–40 servicios/mes", detail: "Pide recomendación a cada cliente. Mide cuántos vuelven." },
  { id: "t13", phase: "Semana 5-8", title: "Hacer 1 restauración", detail: "Mide tiempo y margen. No descuides el mantenimiento." },
  { id: "t14", phase: "Semana 9-12", title: "Decidir con números", detail: "Si el negocio cubre el crédito y tu sueldo, solicita el crédito. Si no, ajusta o sigue móvil." },
  { id: "t15", phase: "Semana 9-12", title: "No poner la casa de garantía", detail: "El aval personal de tu papá es suficiente si ambos están de acuerdo. La casa no se toca." }
];

MT.DEFAULT_TRAINING = [
  { id: "c1", title: "Electricidad básica de motos", detail: "Batería, luces, arranque y carga.", hours: 6 },
  { id: "c2", title: "Sistema de carga y baterías", detail: "Alternador, regulador y pruebas.", hours: 4 },
  { id: "c3", title: "Inyección electrónica / EFI", detail: "Sensores, inyectores, ECU y códigos.", hours: 8 },
  { id: "c4", title: "Escáner y diagnóstico", detail: "Leer códigos y probar en motos reales.", hours: 4 },
  { id: "c5", title: "Carburadores y afinación", detail: "Limpieza, ajuste y sincronización.", hours: 4 },
  { id: "c6", title: "Frenos, suspensión y cadenas", detail: "Seguridad y mantenimiento.", hours: 4 },
  { id: "c7", title: "Seguridad y residuos", detail: "Aceite usado, llantas y baterías.", hours: 2 },
  { id: "c8", title: "Presupuestos, garantía y trato", detail: "Cobrar bien y evitar reclamos.", hours: 2 }
];

MT.DEFAULT_COMPETITORS = [
  { id: "cp1", name: "Servicio Motorizado Andrés", address: "Barrio Kennedy, E/17 y 18, diagonal segunda, 2 cuadras del anterior Municipio", phone: "0988297352", brands: "Suzuki (autorizado)", notes: "Desde 1999. Marca posicionada." },
  { id: "cp2", name: "Taller Venemotos", address: "La Libertad", phone: "", brands: "Suzuki / multimarca", notes: "Horario Lun–Sáb 8:30–21:00." },
  { id: "cp3", name: "Moto-Pen", address: "16 entre calles 26, una cuadra del Liceo Cristiano", phone: "", brands: "Suzuki", notes: "Concesionario Suzuki." },
  { id: "cp4", name: "Multimarcas Camila", address: "Santa Elena", phone: "0939218816", brands: "Bajaj (autorizado)", notes: "Queda fuera de La Libertad centro." },
  { id: "cp5", name: "Emergency Moto", address: "Santa Elena", phone: "0978623131", brands: "Bajaj (autorizado)", notes: "Queda fuera de La Libertad centro." },
  { id: "cp6", name: "Total Motors", address: "C. 27 184, La Libertad", phone: "", brands: "Multimarca", notes: "Taller de reparación de motos. Lun–Vie 8:30–18:00." },
  { id: "cp7", name: "Motor 1 — William Morales Solano", address: "Calle 17 y Av. Tercera A, Barrio 11 de Diciembre", phone: "0958988221", brands: "Daytona", notes: "Taller de la zona." }
];

MT.DEFAULT_PRICES = [
  { id: "p1", name: "Cambio de aceite y filtro", hint: "Moto 150 cc. Anota si incluye repuesto." },
  { id: "p2", name: "Pastillas de freno", hint: "Mano de obra. Repuesto aparte." },
  { id: "p3", name: "Afinación", hint: "Bujía, filtro, carburador/inyección, cadena." },
  { id: "p4", name: "Diagnóstico eléctrico", hint: "Revisión de carga, batería y luces." }
];

MT.NAME_IDEAS = [
  { name: "MotoClínica Península", why: "Suena a diagnóstico y reparación profesional; “Península” es identidad local." },
  { name: "Taller El Engranaje", why: "Mecánico, memorable y fácil de decir; sirve para restauración." },
  { name: "Moto Restaura La Libertad", why: "Destaca la restauración y la plaza; bueno para redes." },
  { name: "MotoTaller La Libertad", why: "Descriptivo y directo; fácil de buscar en Google." },
  { name: "Taller Torque", why: "Corto y técnico; puede gustar a clientes moteros." }
];

MT.CONCEPTS = [
  { t: "Ticket", d: "Lo que paga un cliente por un servicio. No es tu ganancia: es el precio total." },
  { t: "Costo variable", d: "Lo que gastas en repuestos e insumos cada vez que haces un servicio. Cambia con la cantidad." },
  { t: "Margen", d: "Lo que queda después de restar el costo variable. Con ese dinero pagas costos fijos, crédito y tu sueldo." },
  { t: "Costos fijos", d: "Lo que pagas aunque no vendas: luz, agua, transporte, marketing, permisos." },
  { t: "Punto de equilibrio", d: "Cuántos servicios necesitas al mes para cubrir todo, incluido tu sueldo y la cuota del crédito." },
  { t: "Cobertura", d: "Qué porcentaje de tu punto de equilibrio alcanzas. 100% o más: cubres. Menos: todavía no." },
  { t: "Caja", d: "El dinero disponible. No es lo mismo que la ganancia: puedes ganar en el papel y quedarte sin caja." },
  { t: "Garantía", d: "Lo que prometes si algo falla. Escríbela; no prometas lo que no puedes cumplir." }
];

MT.GUIDE = [
  { t: "1. La idea", b: [
    "Taller de mantenimiento, reparación y restauración de motos.",
    "Mantenimiento: aceite, filtros, frenos, cadenas, llantas, baterías y eléctrico. Es la caja del día.",
    "Restauración: proyectos por cotización, fotos antes/después y margen más alto. No es la entrada diaria.",
    "La señal del test fue “Oficios, reparación y mantenimiento” (78%). La restauración de una moto desde cero es tu prueba práctica."
  ]},
  { t: "2. El mercado", b: [
    "La Libertad: 112.247 habitantes (Censo 2022), el cantón más poblado de Santa Elena.",
    "Santa Elena: 22.789 motocicletas (CINAE, dic-2025). Hay base de demanda.",
    "Competencia: talleres autorizados Suzuki/Bajaj y talleres independientes.",
    "Ya existe “Servicio Motorizado Andrés” (Suzuki, desde 1999). No uses ese nombre.",
    "Tu espacio: motos fuera de garantía, atención rápida, recogida/entrega y restauración."
  ]},
  { t: "3. El local", b: [
    "32 m², entrada independiente, 220 V, agua, desagüe, gas, ventilación y espacio para 2–3 motos.",
    "El flujo de gente es bajo: el taller vive de recomendación, Google y WhatsApp. Ofrece recogida/entrega.",
    "Lo primero es el uso de suelo. Si el GAD no permite taller mecánico, no compres herramientas ni adecúes.",
    "Permisos: patente, funcionamiento, bomberos, residuos (aceite, llantas, baterías)."
  ]},
  { t: "4. El dinero", b: [
    "Inversión recomendada: $3.860. Financiamiento: $4.000 ($1.000 propio + $3.000 crédito).",
    "Colchón: $140. Contingencia 20%: $772. Brecha: $632.",
    "Cuota del crédito: $100,69/mes a 13,5% efectivo a 36 meses.",
    "Base: 45 servicios/mes, ticket $25, costo variable $10, 0,5 restauración/mes, costos fijos $200 y sueldo $500 desde el mes 4.",
    "Resultado base: -$25,69/mes desde el mes 4; caja al mes 12: $2.531,69.",
    "Equilibrio: 46,7 servicios/mes con 0,5 restauración; 53,4 sin restauración.",
    "La proyección de $12.000/año (40 servicios/mes) está por debajo del equilibrio. Hay que validar 47–54 servicios/mes o más restauración."
  ]},
  { t: "5. La ruta de 90 días", b: [
    "Días 1–15: permisos, nombre, RUC, 5 competidores, 15 entrevistas, 3 precios, cotizaciones y mentor.",
    "Días 16–30: capacitación, lista de precios, garantía, WhatsApp/Google Maps y servicio móvil.",
    "Días 31–60: 30–40 servicios/mes, recomendación, recompra, 1 restauración y revisión de caja.",
    "Días 61–90: decidir con números. Si el negocio cubre crédito y sueldo, pedir el crédito; si no, ajustar."
  ]},
  { t: "6. Capacitación", b: [
    "1–2 meses con un mentor. Semanas 1–2: teoría y práctica supervisada; semanas 3–4: reparaciones supervisadas.",
    "Temas: electricidad, carga/baterías, inyección/EFI, escáner, carburadores, frenos/suspensión, seguridad y residuos, presupuestos y garantía.",
    "No cobre lo que no domina. Si dañas una moto, respondes."
  ]},
  { t: "7. Nombres", b: [
    "MotoClínica Península, Taller El Engranaje y Moto Restaura La Libertad son las tres recomendaciones.",
    "Evita “Servicio Motorizado Andrés” y cualquier nombre con marcas de motos (Suzuki, Bajaj, Honda).",
    "Verifica disponibilidad en Google, Facebook/Instagram y SRI antes de imprimir letreros."
  ]},
  { t: "8. Riesgos y decisiones", b: [
    "Si el GAD niega el uso de suelo, busca otro local o trabaja como servicio móvil. No adaptes.",
    "Si la demanda es menor a 47 servicios/mes, no pidas el crédito; ajusta o sigue móvil.",
    "No pongas la casa de garantía. El aval personal de tu papá es suficiente si ambos están de acuerdo.",
    "El apoyo familiar de $500/mes por 3 meses es aparte del aporte de $1.000."
  ]}
];

MT.FIXED_COST_LABELS = [
  ["utilities", "Luz, agua y gas"],
  ["transport", "Transporte / recogida"],
  ["marketing", "Marketing"],
  ["phone", "Teléfono / internet"],
  ["permitInsurance", "Permisos / seguro / contador"],
  ["waste", "Residuos / mantenimiento"]
];

MT.DEFAULT_STATE = {
  profile: {
    ownerName: "",
    businessName: "Mi taller",
    city: "La Libertad",
    province: "Santa Elena",
    businessType: "Taller de motos",
    stage: "Validando",
    onboarded: false
  },
  idea: {
    what: "Mantenimiento, reparación y restauración de motos.",
    who: "Dueños de moto de La Libertad: mototaxis, repartidores, estudiantes y pescadores.",
    why: "Diagnóstico claro, garantía y recogida/entrega.",
    how: "Voy a medir servicios/mes, cuántos vuelven y mi margen."
  },
  assumptions: {
    services: 45,
    ticket: 25,
    variableCost: 10,
    restorations: 0.5,
    restorationMargin: 200,
    ownerDraw: 500,
    supportMonthly: 500,
    supportMonths: 3,
    loan: 3000,
    annualRate: 0.135,
    termMonths: 36,
    tools: 1100,
    adaptation: 1000,
    permits: 60,
    inventory: 500,
    workingCapital: 1200,
    ownCapital: 1000,
    fixedCosts: {
      utilities: 50,
      transport: 50,
      marketing: 30,
      phone: 25,
      permitInsurance: 25,
      waste: 20
    }
  },
  tasks: [],
  training: [],
  competitors: [],
  prices: [],
  interviews: [],
  pilot: [],
  selectedName: ""
};

MT.DEFAULT_STATE.tasks = MT.DEFAULT_TASKS.map(t => ({ ...t, done: false }));
MT.DEFAULT_STATE.training = MT.DEFAULT_TRAINING.map(t => ({ ...t, status: 0 }));
MT.DEFAULT_STATE.competitors = MT.DEFAULT_COMPETITORS.map(c => ({ ...c, visited: false, priceOil: null, priceBrakes: null, priceTune: null, wait: null, warranty: "" }));
MT.DEFAULT_STATE.prices = MT.DEFAULT_PRICES.map(p => ({ ...p, sources: [null, null, null], yourPrice: null, yourCost: null }));
