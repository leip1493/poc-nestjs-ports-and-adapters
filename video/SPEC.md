GOAL:    El espectador entiende cómo la Arquitectura Hexagonal + TDD con Object Mothers + guardrails en AGENTS.md permiten construir software mantenible e impulsado por agentes de IA sin acoplar el negocio.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    36 s x 30 fps = 1080 frames (silent delivery; ready for music bed)
LOOK:    ground #F4F5F7 with 64 px #E2E5EB 1 px architectural grid;
         ink #111827 primary, #4B5563 secondary, #FFFFFF on dark code blocks (#111827);
         accent #E0234E (NestJS crimson: active port boundary, TDD Red, final mark) and #059669 (TDD Green);
         display face Outfit 800 at 84-96 px (-0.03em tracking);
         body face Inter 500 at 32-36 px; code face JetBrains Mono 500 at 24-28 px;
         elevation: crisp 2 px technical borders, shadow 0 14px 34px rgba(17,24,39,0.08).
OBJECTS: 1) Código acoplado vs. capas hexagonales concéntricas (domain, application, infrastructure) con puerto UserRepository;
         2) Ciclo TDD (it.todo -> RED -> GREEN -> REFACTOR) alimentado por UserMother;
         3) Guía de agentes (AGENTS.md + docs/agents/) validando build, test, e2e y lint.
MOTION:  enter power3.out (12-18 frames), move power2.inOut (14-20 frames), exit power2.in (10 frames),
         staggers 4-6 frames; all elements use gsap.fromTo and land cleanly inside 90% action-safe / 80% title-safe.
SHOTS:
  1. hook       (0.0 - 4.5 s)   : Código enredado (Controller + SQL + Lógica) se bloquea; pregunta central sobre escalar con agentes.
  2. hexagon    (4.5 - 13.5 s)  : Hexágono crece capa por capa: domain (puro) -> application -> infrastructure, regla de dependencia y puerto UserRepository.
  3. tdd-mother (13.5 - 23.5 s) : Flujo TDD en 4 pasos (it.todo -> Red -> Green -> Refactor) usando UserMother y mocks sin base de datos.
  4. agents     (23.5 - 30.5 s) : AGENTS.md + docs/agents/ dirigen al agente paso a paso hasta pasar build, test, test:e2e y lint.
  5. why        (30.5 - 36.0 s) : Por qué importa: 3 pilares convergentes en una sola idea + cierre poc-nestjs-ports-and-adapters.
BANNED:  dark navy void, neon glow, bloom, floating particles, glassmorphism, cream-paper serif, 3-cards-in-a-row, corner-docked logo, text moving while read.
QA:      Check midpoints of all 5 scenes (2.0s, 7.5s, 11.5s, 16.0s, 21.0s, 27.0s, 33.5s) via snapshot + check --json (0 errors).
