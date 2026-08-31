Task completed.
sumo de Tokens en OmniRoute vs Claude Directo
## Contexto
Investigación para determinar por qué Claude a través de OmniRoute (docker 'omniroute', localhost:20128) consume más tokens que Claude directo.
## Hipótesis Iniciales
1. **Prompt-Cache**: OmniRoute podría no estar reenviando correctamente las cabeceras de caché al upstream, causando que cada request envíe todo el contexto sin cachear.
2. **Failover Encadenado**: Múltiples intentos a diferentes proveedores por request, multiplicando el consumo de tokens.
3. **Doble Modelo**: Posible tráfico adicional generado por modelos pequeños o configuraciones adicionales.
## Pasos a Seguir
1. Verificar si OmniRoute reenvía correctamente las cabeceras de caché ( y ).
2. Analizar logs de OmniRoute para detectar patrones de failover o retries.
3. Revisar configuraciones de modelos en  y .
## Paso 1: Verificación de Prompt-Cache
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
  0     0    0     0    0     0      0      0 --:--:-- --:--:-- --:--:--     0100   238    0   125  100   113  15960  14427 --:--:-- --:--:-- --:--:-- 34000
{"error":{"message":"No active credentials for provider: anthropic","type":"invalid_request_error","code":"model_not_found"}}### Resultado de la prueba:
La solicitud falló con error: . Esto sugiere que OmniRoute no está configurado correctamente para reenviar las cabeceras de caché o que falta autenticación.
### Resultado de la prueba:
La solicitud falló con error: No active credentials for provider: anthropic. Esto sugiere que OmniRoute no está configurado correctamente para reenviar las cabeceras de caché o que falta autenticación.
### Análisis del código de caché:
OmniRoute implementa un sistema de caché semántico que verifica las cabeceras . Sin embargo, no se encontró evidencia clara de que reenvíe las cabeceras de caché de Anthropic () al upstream. Esto podría indicar que el caché de OmniRoute opera de manera independiente y no aprovecha el caché del proveedor.
### Análisis del código de caché:
OmniRoute implementa un sistema de caché semántico que verifica las cabeceras x-omniroute-no-cache. Sin embargo, no se encontró evidencia clara de que reenvíe las cabeceras de caché de Anthropic (anthropic-beta: prompt-caching) al upstream. Esto podría indicar que el caché de OmniRoute opera de manera independiente y no aprovecha el caché del proveedor.
## Paso 2: Análisis de Failover Encadenado
### Logs de OmniRoute:
Los logs muestran múltiples solicitudes exitosas al modelo  con , lo que indica que no hay intentos adicionales de failover en estas solicitudes. Sin embargo, esto no descarta la posibilidad de que en otros escenarios (como errores 429 o timeouts) se intente failover a otros proveedores, multiplicando el consumo de tokens.
## Paso 2: Análisis de Failover Encadenado
### Logs de OmniRoute:
Los logs muestran multiples solicitudes exitosas al modelo mistral/devstral-latest con 0 fallbacks, lo que indica que no hay intentos adicionales de failover en estas solicitudes. Sin embargo, esto no descarta la posibilidad de que en otros escenarios (como errores 429 o timeouts) se intente failover a otros proveedores, multiplicando el consumo de tokens.
## Paso 3: Configuración de Modelos
### Análisis de :
- **ANTHROPIC_MODEL**:  (modelo principal)
- **ANTHROPIC_SMALL_FAST_MODEL**:  (modelo rápido)
- **CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY**:  (habilitado)

### Análisis de :
- **ANTHROPIC_MODEL**:  (modelo principal)
- **ANTHROPIC_SMALL_FAST_MODEL**:  (modelo rápido)
- **CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY**:  (habilitado)
## Paso 3: Configuración de Modelos
### Análisis de claude-omni:
- ANTHROPIC_MODEL: omni (modelo principal)
- ANTHROPIC_SMALL_FAST_MODEL: omni-fast (modelo rápido)
- CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY: 1 (habilitado)

### Análisis de claude-fast:
- ANTHROPIC_MODEL: omni-fast (modelo principal)
- ANTHROPIC_SMALL_FAST_MODEL: omni-fast (modelo rápido)
- CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY: 1 (habilitado)
## Conclusiones Preliminares
1. **Prompt-Cache**: OmniRoute implementa su propio sistema de caché semántico, pero no hay evidencia clara de que reenvíe las cabeceras de caché de Anthropic al upstream. Esto podría causar que cada solicitud reenvíe todo el contexto sin cachear, aumentando el consumo de tokens.

2. **Failover Encadenado**: Los logs muestran solicitudes exitosas sin fallbacks, pero no se puede descartar que en escenarios de error (429, timeouts) se intente failover a otros proveedores, multiplicando el consumo de tokens.

3. **Doble Modelo**: La configuración de  y  utiliza modelos  y , que podrían estar generando tráfico adicional si no están optimizados.
## Conclusiones Preliminares
1. Prompt-Cache: OmniRoute implementa su propio sistema de caché semántico, pero no hay evidencia clara de que reenvíe las cabeceras de caché de Anthropic al upstream. Esto podría causar que cada solicitud reenvíe todo el contexto sin cachear, aumentando el consumo de tokens.

2. Failover Encadenado: Los logs muestran solicitudes exitosas sin fallbacks, pero no se puede descartar que en escenarios de error (429, timeouts) se intente failover a otros proveedores, multiplicando el consumo de tokens.

3. Doble Modelo: La configuración de claude-omni y claude-fast utiliza modelos omni y omni-fast, que podrían estar generando tráfico adicional si no están optimizados.
## Recomendaciones de Bajo Riesgo
1. **Verificar y habilitar el reenvío de cabeceras de caché**: Asegurarse de que OmniRoute reenvíe las cabeceras  y  al upstream para aprovechar el caché de Anthropic.

2. **Monitorear logs en escenarios de error**: Analizar logs de OmniRoute durante errores 429 o timeouts para detectar patrones de failover y ajustar la configuración si es necesario.

3. **Optimizar configuración de modelos**: Revisar y ajustar la configuración de  y  para evitar tráfico adicional innecesario.
## Recomendaciones de Bajo Riesgo
1. Verificar y habilitar el reenvío de cabeceras de caché: Asegurarse de que OmniRoute reenvíe las cabeceras anthropic-beta: prompt-caching y cache_control al upstream para aprovechar el caché de Anthropic.

2. Monitorear logs en escenarios de error: Analizar logs de OmniRoute durante errores 429 o timeouts para detectar patrones de failover y ajustar la configuración si es necesario.

3. Optimizar configuración de modelos: Revisar y ajustar la configuración de omni y omni-fast para evitar tráfico adicional innecesario.
