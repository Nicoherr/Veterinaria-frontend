# Informe de cobertura de testing — VetSM

**Fecha de ejecución/revisión:** 14 de diciembre de 2026
**Frontend:** [Nicoherr/Veterinaria-frontend](https://github.com/Nicoherr/Veterinaria-frontend)  
**Backend asociado:** [Nicoherr/Veterinaria-backend](https://github.com/Nicoherr/Veterinaria-backend)

## Resumen ejecutivo

| Componente | Evidencia disponible | Resultado |
|---|---|---|
| Frontend | Suite ejecutada localmente con Karma, Jasmine, Chrome Headless e Istanbul | **62/62 pruebas exitosas** |
| Backend | Revisión de las pruebas y configuración de CI en `main` (`6901f28ac6d4034d66f1cfd8c5c85cd930f0eba4`) | **11 métodos de prueba identificados; porcentaje de cobertura no disponible** |

El enlace proporcionado inicialmente apunta al frontend. El README del proyecto identifica como backend asociado el repositorio `Veterinaria-backend`, que es el utilizado para esta revisión.

## Frontend

### Herramientas y ejecución

- React y pruebas con Jasmine/Karma.
- Componentes compilados e instrumentados mediante Webpack, Babel e Istanbul.
- Ejecución en Chrome Headless.
- Comando reproducible desde la raíz del frontend:

```bash
npm ci
npm run test:coverage
```

### Resultado medido

| Métrica | Cubierto | Total | Cobertura |
|---|---:|---:|---:|
| Sentencias | 983 | 1032 | **95.25 %** |
| Líneas | 923 | 955 | **96.64 %** |
| Funciones | 258 | 271 | **95.20 %** |
| Ramas | 417 | 583 | **71.52 %** |

La configuración de Karma exige globalmente al menos 75 % en sentencias, 75 % en líneas, 70 % en funciones y 55 % en ramas. El resultado ejecutado supera los cuatro umbrales. Karma genera el informe HTML en `coverage/`.

### Áreas cubiertas por las pruebas existentes

- Renderizado de rutas y pantallas principales, incluyendo autenticación y vistas protegidas.
- Formularios y validaciones de contacto, acceso y registro.
- Estado de autenticación y carrito.
- Citas, ficha clínica, perfil, mascotas y registro de mascotas.
- Servicio de mascotas, validaciones y cliente HTTP.
- En el cliente HTTP: inclusión del token, cabeceras JSON, lectura de respuestas y respuesta 401.

### Límites de la evidencia

- Las llamadas de red del cliente HTTP se prueban con `fetch` simulado; la suite no acredita por sí sola la integración en vivo con el backend.
- La cobertura es una medida de ejecución de código, no una garantía de que estén comprobados todos los requisitos o resultados de negocio.
- No se ejecutó una prueba end-to-end con frontend, API y base de datos funcionando conjuntamente.

## Backend

### Herramientas y ejecución configurada

El backend usa Spring Boot y JUnit 5 (dependencia `spring-boot-starter-test`), con Mockito y MockMvc en pruebas unitarias y de integración. El perfil de pruebas utiliza MySQL; el README indica que no se usa H2.

Desde la raíz del backend:

```bash
docker compose up -d mysql
./mvnw -B test
```

El workflow de GitHub Actions también inicia un servicio MySQL y ejecuta `./mvnw -B test` antes del despliegue.

### Casos identificados

Se revisaron **11 métodos de prueba en 6 clases**:

- **Aplicación e integración (`BackendApplicationTests`, 2):** carga del contexto; registro, creación de mascota y cita, aislamiento de recursos entre usuarios y omisión de la contraseña en la respuesta.
- **Autenticación (`AuthControllerTest`, 2):** normalización del correo y respuesta de login; rechazo de contraseña incorrecta.
- **Mascotas (`MascotaControllerTest`, 2):** creación asociada al usuario autenticado y ocultamiento de mascota ajena como no encontrada.
- **Citas (`CitaControllerTest`, 1):** creación de cita asociada a la mascota propia y al usuario autenticado.
- **Errores (`GlobalExceptionHandlerTest`, 3):** conversión de entrada inválida, JSON mal formado y error inesperado a respuestas HTTP.
- **Seguridad (`SecurityConfigTest`, 1):** lectura de orígenes CORS configurados.

### Cobertura porcentual y límites

No se publica un porcentaje de cobertura del backend en este informe: el `pom.xml` revisado no configura JaCoCo y no se ejecutó Maven contra ese repositorio en este entorno. El workflow valida que las pruebas pasen, pero no genera ni publica un reporte porcentual de cobertura.

Los casos identificados cubren flujos representativos de autenticación, recursos y autorización por propietario, pero no demuestran cobertura completa de endpoints, validaciones, ramas de seguridad, repositorios, migraciones o escenarios de error.

## Recomendaciones

1. Añadir JaCoCo al backend y publicar los reportes XML/HTML como artefacto de CI.
2. Completar pruebas backend para registro inválido/duplicado, recursos inexistentes, validaciones de entrada, acceso sin token/token inválido y operaciones de listado.
3. Añadir pruebas de integración que recorran desde la interfaz hasta la API para los flujos principales, manteniendo separadas las pruebas de componentes.
4. Conservar los umbrales actuales del frontend y evaluar un umbral de ramas más alto a medida que se amplíen los casos.
