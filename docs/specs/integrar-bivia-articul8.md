# Integrar Bivia de Articul8 como proveedor de decisiones

## OBJETIVO

Añadir a OmniRoute una integración nativa y segura con la API de decisiones Bivia de
Articul8. Bivia no es OpenAI-compatible y no debe fingirse como proveedor de chat.

## ALCANCE

1. Registrar `bivia`/Articul8 en el catálogo de proveedores con identidad visual y textos
   mínimos siguiendo los patrones existentes.
2. Permitir crear y probar una conexión Bivia. Para tokens `ory_at_`, enviar
   `Authorization: Bearer <token>`; mantener la implementación preparada para claves API
   oficiales mediante el esquema documentado sin exponer secretos.
3. Implementar un endpoint nativo autenticado de OmniRoute para reenviar decisiones Bivia,
   con una ruta coherente con la arquitectura existente. Debe aceptar solo la lista cerrada
   de operaciones soportadas y validar el cuerpo antes de contactar al upstream.
4. Preservar el JSON tipado de respuesta de Bivia y propagar errores con el formato normal
   de OmniRoute, sin registrar encabezados de autenticación ni cuerpos sensibles.
5. Añadir pruebas unitarias con `fetch` simulado que demuestren: encabezado Bearer para
   `ory_at_`, rechazo de operación desconocida, ausencia de credenciales, upstream 401 y
   respuesta 200 preservada.
6. Añadir documentación breve de uso del endpoint, dejando explícito que Bivia es un motor
   de decisiones y no un modelo de chat/OpenAI.
7. Mantener el cambio pequeño: no desplegar, no tocar credenciales reales y no rediseñar el
   router de chat ni los combos.

## FUERA DE ALCANCE

- Convertir decisiones Bivia en texto de chat.
- Añadir Bivia a combos de modelos generativos.
- Guardar o inventar una credencial.
- Hacer llamadas reales durante las pruebas automatizadas.

ACEPTACION

test -f .fabrica-verify
rg -q 'bivia' src open-sse docs tests
! rg -n 'ory_at_[A-Za-z0-9_.-]{40,}' src open-sse docs tests
npm run test:scoped

PREMISES

I El registro de Inception muestra el patrón vigente de proveedor con autenticación Bearer — open-sse/config/providers/registry/inception/index.ts:3-10
I Las pruebas de conexión se resuelven mediante el handler POST dedicado por proveedor — src/app/api/providers/[id]/test/route.ts:814-840
I Los endpoints nativos validan el JSON antes de resolver credenciales y contactar upstream — src/app/api/v1/search/route.ts:109-128
I La documentación oficial de Bivia declara la base `https://api.articul8.ai/bivia` y nueve operaciones tipadas — https://articul8.ai/bivia
I Una prueba real de `POST /boolean` respondió HTTP 200 con `status=answered` y modelo `dec-1`; el token OAuth funcionó como Bearer y el encabezado `apikey` respondió 401 — verificación de Supercodex 2026-12-02
I La credencial real no está en el repositorio ni forma parte del encargo — verificación de Supercodex 2026-12-02
