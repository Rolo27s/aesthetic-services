# Estetica - Plataforma de reservas para peluquería

Aplicación web propia y responsive para que un centro de estética pueda mostrar sus servicios y permitir que los clientes realicen reservas sin depender de marketplaces como Booksy.

## Objetivo

Crear una plataforma sencilla, económica y fácil de mantener con:

- Reservas públicas sin registro obligatorio.
- Calendario de citas para administración.
- Gestión de servicios, profesionales, horarios y pagos.
- Confirmaciones por correo electrónico.
- Diseño adaptable a móviles.
- Costes fijos de infraestructura muy bajos.

## Tecnología recomendada

| Componente | Tecnología | Motivo |
| --- | --- | --- |
| Frontend | React + Vite | Aplicación web rápida, responsive y con bajo coste de desarrollo y alojamiento |
| Backend y base de datos | Supabase | PostgreSQL, autenticación, API y políticas de seguridad |
| Hosting | Cloudflare Pages | Hosting, HTTPS y despliegues continuos sin coste fijo inicial |
| Pagos | Stripe Checkout | Anticipos o pagos completos con comisión por transacción |
| Correos | Resend | Confirmaciones, cancelaciones y recordatorios |
| Control de versiones | GitHub | Código versionado desde el primer día |

No se recomienda Next.js para esta primera versión ni desarrollar aplicaciones Android/iOS independientes. React + Vite permite convertir la solución en una PWA para que el cliente pueda añadirla a la pantalla de inicio.

## Funcionalidades

### Área pública

- Página principal con nombre, logotipo y fotografías.
- Ubicación y datos de contacto.
- Catálogo de servicios y precios.
- Selección de servicio.
- Selección de profesional, si existen varios.
- Selección de día y hora disponible.
- Datos del cliente: nombre, teléfono y correo electrónico.
- Pago opcional de anticipo o importe completo.
- Confirmación de la reserva por correo electrónico.

### Área privada

- Inicio de sesión protegido para administradores.
- Calendario diario, semanal y mensual.
- Crear, modificar y cancelar citas.
- Bloquear horarios y periodos de vacaciones.
- Gestionar servicios y precios.
- Consultar clientes y su historial.
- Consultar pagos y estado de las reservas.

### Fuera del alcance inicial

No incluir en el MVP:

- Chat interno.
- Programa de fidelización.
- Estadísticas avanzadas.
- Desarrollo nativo para Android o iOS.
- Personalización compleja que no esté vinculada a una necesidad inmediata.

## Modelo de datos

Crear las siguientes tablas en Supabase:

| Tabla | Contenido |
| --- | --- |
| `users` | Usuarios administradores |
| `customers` | Clientes |
| `services` | Servicios y precios |
| `staff` | Profesionales |
| `availability` | Horarios disponibles |
| `appointments` | Reservas |
| `payments` | Pagos y anticipos |

La disponibilidad y la creación de reservas deben validarse en el backend, no únicamente en el frontend. De esta forma se evita que dos personas reserven simultáneamente el mismo horario.

Activar Supabase Auth y aplicar políticas RLS para que:

- Los clientes puedan consultar servicios y disponibilidad.
- Los clientes puedan crear reservas válidas.
- Solo los administradores puedan modificar horarios, servicios y reservas.
- Nadie pueda leer datos privados que no le correspondan.

## Prerequisitos

- Node.js LTS. -> v26-15-1
- npm o pnpm. -> npm v12.2.3
- Cuenta de GitHub. -> Rolo27s
- Cuenta de Supabase. -> ok
- Cuenta de Cloudflare. -> ok
- Cuenta de Stripe. -> ok
- Cuenta de Resend. -> ok
- Dominio propio, preferiblemente `.es`. -> pendiente

## 1. Preparar el repositorio

```bash
git init
git branch -M main
npx create-vite@latest . --template react   
npm install
npm install @supabase/supabase-js @supabase/ssr
git remote add origin https://github.com/Rolo27s/aesthetic-services.git
git add .
git commit -m "first commit"
git push -u origin main
```

Si el proyecto ya existe en GitHub, clónalo y trabaja desde una rama por funcionalidad.

```bash
git clone https://github.com/Rolo27s/aesthetic-services.git
cd estetica
npm install
```

## 2. Configurar Supabase

1. Crear un nuevo proyecto en Supabase.
2. Elegir una región cercana a los clientes.
3. Crear las tablas `users`, `customers`, `services`, `staff`, `availability`, `appointments` y `payments`.
4. Definir claves primarias, claves foráneas, restricciones y índices.
5. Crear políticas RLS.
6. Crear funciones o endpoints del backend para comprobar disponibilidad y crear reservas de forma segura.
7. Activar autenticación para administradores.

Guardar las claves públicas y privadas separadamente. No publicar las claves privadas en el repositorio ni en variables accesibles desde el navegador.

Crear un archivo `.env.local` en el frontend:

```dotenv
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_publica
VITE_STRIPE_PUBLISHABLE_KEY=tu_clave_publicable
VITE_APP_URL=https://tu-dominio.es
```

No subir `.env.local` a GitHub.

## 3. Diseñar la identidad visual

Antes de implementar interfaces:

- Definir nombre, logotipo y colores.
- Preparar fotografías de calidad.
- Definir el tono de los textos.
- Crear la navegación principal.
- Diseñar primero la página móvil y comprobar después el escritorio.
- Mantener contrastes, tamaños de texto y controles táctiles accesibles.

## 4. Construir el MVP

La primera entrega debe incluir únicamente:

1. Página principal.
2. Catálogo de servicios y precios.
3. Selección de profesional.
4. Calendario con horarios disponibles.
5. Formulario de cliente sin registro.
6. Creación segura de reservas.
7. Gestión diaria, semanal y mensual de citas.
8. Modificación y cancelación de reservas.
9. Bloqueo de horarios y vacaciones.
10. Gestión de servicios, profesionales y precios.

Comandos habituales:

```bash
npm run dev
npm run build
npm run preview
npm test
```

Durante el desarrollo, comprobar también:

- Reservas simultáneas.
- Cancelaciones y cambios de horario.
- Estados de reserva.
- Permisos de administración.
- Uso móvil.
- Errores de conexión y validaciones.

## 5. Integrar pagos

La integración de Stripe puede incorporarse después de validar las reservas básicas.

Tareas:

1. Crear productos o precios asociados a servicios, si procede.
2. Iniciar Stripe Checkout desde el backend.
3. Configurar el anticipo o pago completo.
4. Crear una sesión de pago vinculada a la reserva.
5. Configurar webhooks para confirmar pagos.
6. Guardar el estado del pago en `payments`.
7. Evitar confirmar una reserva hasta que la operación de pago se haya validado.

Las claves privadas de Stripe deben permanecer en el backend o en los secretos de producción. Nunca deben aparecer en el bundle de React.

## 6. Integrar correos

Configurar Resend para enviar:

- Confirmación de reserva.
- Información de cancelación.
- Recordatorio previo a la cita.
- Aviso de cambios realizados por administración.

Antes de producción, verificar el dominio remitente y configurar los registros DNS indicados por el proveedor.

## 7. Convertir la web en PWA

Añadir una PWA permite que el cliente instale el acceso desde el navegador móvil sin publicar aplicaciones independientes.

Comprobaciones:

- Manifest web con nombre, iconos y colores.
- Service worker.
- HTTPS.
- Iconos para inicio, pantalla de bloqueo y pantalla completa.
- Comportamiento offline razonable.
- No mostrar datos sensibles en caché.

## 8. Publicar

### GitHub

- Mantener `main` estable.
- Usar ramas por funcionalidad.
- Solicitar revisión antes de fusionar cambios críticos.
- Añadir secretos únicamente en el proveedor de hosting.

### Cloudflare Pages

1. Crear el proyecto desde GitHub.
2. Configurar el directorio de salida como `dist`.
3. Configurar el comando de construcción:

   ```bash
   npm run build
   ```

4. Añadir las variables públicas necesarias.
5. Conectar el dominio personalizado.
6. Confirmar que HTTPS está activo.
7. Ejecutar una reserva real de prueba.

### Dominio

Registrar el dominio y configurar los DNS hacia Cloudflare. Una opción habitual es un dominio `.es`, con un coste aproximado anual de 10-20 €.

## 9. Pruebas antes de entregar

Crear una lista de comprobación y aprobar todos los puntos:

- [ ] Crear una reserva válida.
- [ ] Impedir dos reservas simultáneas para la misma hora.
- [ ] Cancelar una reserva.
- [ ] Modificar una reserva.
- [ ] Bloquear horarios y vacaciones.
- [ ] Añadir, editar y desactivar servicios.
- [ ] Añadir profesionales.
- [ ] Ejecutar el proceso de pago de prueba.
- [ ] Validar el webhook de Stripe.
- [ ] Confirmar recepción de correos.
- [ ] Probar el acceso de administración.
- [ ] Probar permisos RLS.
- [ ] Comprobar móvil, tablet y escritorio.
- [ ] Comprobar HTTPS y dominio personalizado.
- [ ] Verificar que no existen claves privadas en el frontend.
- [ ] Crear copia de seguridad inicial.

## 10. Puesta en producción

- Cambiar Stripe a modo producción.
- Verificar las cuentas de Stripe y Resend.
- Configurar el correo remitente.
- Configurar las variables de producción.
- Crear usuarios administrativos reales.
- Revisar los datos iniciales de servicios, profesionales y horarios.
- Ejecutar una reserva real de prueba y cancelarla.
- Documentar cómo cambiar precios, horarios y profesionales.
- Confirmar cómo se realiza una recuperación ante errores.

## Presupuesto orientativo

| Concepto | Coste orientativo |
| --- | --- |
| Dominio `.es` | 10-20 €/año |
| React + Vite | 0 € |
| Supabase Free | 0 € |
| Cloudflare Pages | 0 € |
| Resend Free | 0 € |
| GitHub | 0 € |
| Stripe | Comisión por transacción |
| Total fijo inicial | Aproximadamente 10-20 €/año |

Los planes gratuitos pueden tener limitaciones:

- Supabase puede pausar proyectos por inactividad.
- Los planes gratuitos pueden no incluir backups automáticos completos.
- La capacidad y los límites pueden variar con el tiempo.
- No hay garantías empresariales equivalentes a planes de pago.

Antes de publicar, revisar los límites vigentes de cada proveedor y planificar la subida de plan cuando el volumen de reservas, almacenamiento o disponibilidad lo requiera.

## Entregas recomendadas

### Entrega 1 - MVP

- Web pública.
- Servicios y precios.
- Reservas.
- Calendario.
- Gestión administrativa.
- Seguridad RLS.

### Entrega 2

- Stripe Checkout.
- Anticipos o pagos completos.
- Webhooks y estados de pago.
- Correos automáticos.
- PWA.
- Mejoras de experiencia.

Mantener la primera entrega sencilla permite validar la operación antes de aumentar la complejidad.
