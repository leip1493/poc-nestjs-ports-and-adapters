# Storylines — `poc-nestjs-ports-and-adapters`

Supuestos iniciales:
- **Duración:** 30–40 s
- **Aspecto:** 1920×1080 (16:9), 30 fps
- **Audio:** Música + efectos de sonido generados localmente (sin narración de voz, gratis; opcionalmente se puede añadir voz con TTS local o HeyGen si se solicita)

---

## Opción A (Recomendada): El viaje de un `POST /user`
*Porque sigue una petición real desde HTTP hasta SQLite, haciendo visible la arquitectura hexagonal en acción.*

- **Dispositivo y forma:** *The worked example* (un dato real cruzando capas) · *One continuous take* (cámara continua por el interior del sistema).
- **Qué ve y siente el espectador:** Una petición `POST /user` con `CreateUserDto` entra por `UserController` y viaja sin cortes desde `infrastructure/` hacia `application/` (`UserCreator.execute`) y `domain/` (`User.create`, `UserId`, `UserEmail`), deteniéndose ante el puerto abstracto `UserRepository` antes de encajar en `TypeOrmUserRepository`. Se siente como un recorrido fluido por el interior de una máquina bien ensamblada donde el dominio nunca toca la base de datos.
- **Primeros 2 segundos:** Un payload JSON con nombre y correo aparece en primer plano y se convierte en un paquete que impacta el endpoint `@Post() create()` de `UserController`.
- **Beats:** `Hook (POST /user recibe CreateUserDto) → Tensión (¿qué pasa si cambia SQLite/TypeORM?) → Revelación (capas: Infrastructure → Application → Domain) → Prueba (UserCreator.execute → User.create → UserRepository.save → TypeOrmUserRepository) → Payoff (UserCreator.spec.ts pasando con mock sin base de datos) → Cierre ("Tu dominio no depende de tu base de datos")`
- **Look:** Fondo azul pizarra oscuro (`#0B1020`), tipografía sans geométrica + monoespaciada para archivos reales (`UserCreator.ts`, `UserRepository.ts`), con un hexágono técnico de líneas finas en rojo NestJS (`#E0234E`).
- **Sonido:** Pulso electrónico minimalista con clics mecánicos en cada cruce de capa y un acorde limpio al aprobar los tests.

---

## Opción B: El día que cambió la base de datos
- **Dispositivo y forma:** *Life before and after* · *Split screen to one* (pantalla dividida que colapsa en una).
- **Qué ve y siente el espectador:** A la izquierda, un servicio acoplado a SQLite colapsa con errores al intentar cambiar de motor o testear; a la derecha, `poc-nestjs-ports-and-adapters` mantiene intactos `UserCreator` y `User.ts` mientras solo intercambia el adaptador en `user.module.ts`. Transmite alivio y claridad arquitectónica al ver el lado desacoplado en calma frente al caos del lado acoplado.
- **Primeros 2 segundos:** Pantalla dividida verticalmente: a la izquierda un bloque acoplado tiembla con una alerta de error, mientras a la derecha `UserRepository.ts` (6 líneas exactas) permanece inmóvil y limpio.
- **Beats:** `Hook (split: código acoplado vs. puerto de 6 líneas) → Tensión (el cambio de DB rompe lógica y tests a la izquierda) → Revelación (separación en src/user/: domain, application, infrastructure) → Prueba (TypeOrmUserRepository intercambiable + UserCreator.spec.ts en verde) → Payoff (el split colapsa en la arquitectura limpia completa) → Cierre (poc-nestjs-ports-and-adapters + npm run test)`
- **Look:** Plano técnico gris claro (`#F3F4F6`) en el lado ordenado vs. rojo de alerta tenue en el lado roto, tipografía grotesca de alto contraste y código real del repositorio.
- **Sonido:** Ritmo tech seco con tensión sutil en el lado izquierdo que se resuelve en un beat limpio cuando colapsa la pantalla.

---

## Opción C (Apuesta audaz): El hexágono vivo
- **Dispositivo y forma:** *Type carries the argument / The object is the explanation* · *Cut on the beat + Match cuts*.
- **Qué ve y siente el espectador:** Tipografía cinética gigante y cortes al ritmo de la música transforman las carpetas reales (`domain/`, `application/`, `infrastructure/`) en un hexágono mecánico que se ensambla pieza por pieza en cada golpe de beat. Se siente rápido, editorial y enérgico, ideal para redes o una charla técnica.
- **Primeros 2 segundos:** Texto gigante a pantalla completa: `"6 LÍNEAS"`, que en el primer golpe de beat hace un *match cut* directo al código real de `abstract class UserRepository`.
- **Beats:** `Hook ("6 LÍNEAS" → match cut a UserRepository.ts) → Tensión (código acoplado tachado en un corte seco) → Revelación (3 anillos: Domain, Application, Infrastructure) → Prueba (UserId, UserEmail, UserCreator y TypeOrmUserRepository encajando al beat) → Payoff (hexágono completo disparando npm run test:e2e) → Cierre (NestJS + poc-nestjs-ports-and-adapters)`
- **Look:** Alto contraste blanco puro y negro tinta (`#09090B` / `#FAFAFA`) con acento rojo NestJS (`#E0234E`) reservado al puerto y al cierre, tipografía ultra-bold condensada y cortes duros.
- **Sonido:** Beat electrónico percusivo marcado (~120 BPM) con impactos secos sincronizados a cada corte tipográfico.
