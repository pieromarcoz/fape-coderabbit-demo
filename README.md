# fape-demo-client-service

Microservicio de demostración (estilo FAPE `fps-app-ws-*`) para evaluar **CodeRabbit**
como infraestructura de code review sobre Pull Requests.

> ⚠️ Este repositorio contiene **código de demostración inventado**. No tiene datos
> reales, credenciales reales ni lógica de negocio real de Farmacias Peruanas.
> Su único propósito es mostrar el potencial de CodeRabbit en un escenario controlado.

## Qué hace

API REST simple que gestiona clientes y la acumulación de puntos:

- `GET /api/clients/:document` — obtiene un cliente por número de documento

## Stack

- Node.js + TypeScript
- Express
- PostgreSQL (`pg`)
- Jest (tests)

## Propósito del demo

El repo incluye un `.coderabbit.yaml` con **lineamientos del equipo FAPE** codificados
(prohibido SQL por concatenación, prohibido hardcodear secretos, validación de inputs,
sin `console.log` en producción, tests obligatorios, etc.).

Las Pull Requests de este repo introducen problemas **intencionales** para demostrar
cómo CodeRabbit los detecta automáticamente antes del merge:

1. Vulnerabilidades de seguridad (SQL injection, secretos hardcodeados)
2. Bugs de lógica
3. Violaciones de convenciones del equipo
4. Falta de tests
5. Generación automática de diagramas de secuencia para flujos nuevos
