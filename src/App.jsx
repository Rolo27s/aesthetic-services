import { useEffect, useMemo, useState } from 'react'
import heroImg from './assets/hero.png'
import { isSupabaseConfigured, supabase } from './lib/supabaseClient'
import './App.css'

function getMondayDateString(date = new Date()) {
  const copy = new Date(date)
  const day = copy.getDay()
  const diff = (day === 0 ? -6 : 1) - day
  copy.setDate(copy.getDate() + diff)
  return copy.toISOString().slice(0, 10)
}

function getWeekRange(dateString) {
  const start = new Date(`${dateString}T00:00:00`)
  const end = new Date(start)
  end.setDate(end.getDate() + 7)
  return { startIso: start.toISOString(), endIso: end.toISOString() }
}

function formatWeekRange(dateString) {
  const start = new Date(`${dateString}T00:00:00`)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  const formatter = new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: '2-digit',
  })
  return `${formatter.format(start)} - ${formatter.format(end)}`
}

function combineDateTime(date, time) {
  const dateTime = new Date(`${date}T${time}:00`)
  if (Number.isNaN(dateTime.getTime())) {
    return null
  }
  return dateTime.toISOString()
}

function formatPrice(cents) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

function App() {
  const [services, setServices] = useState([])
  const [staff, setStaff] = useState([])
  const [session, setSession] = useState(null)
  const [loadingCatalog, setLoadingCatalog] = useState(true)
  const [catalogError, setCatalogError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serviceId, setServiceId] = useState('')
  const [staffId, setStaffId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [isErrorMessage, setIsErrorMessage] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminStatusMessage, setAdminStatusMessage] = useState('')
  const [adminStatusError, setAdminStatusError] = useState(false)
  const [weekStart, setWeekStart] = useState(getMondayDateString())
  const [appointments, setAppointments] = useState([])
  const [loadingAppointments, setLoadingAppointments] = useState(false)
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null)

  const selectedService = useMemo(
    () => services.find((service) => service.id === serviceId) ?? null,
    [serviceId, services],
  )

  useEffect(() => {
    async function loadCatalog() {
      if (!isSupabaseConfigured || !supabase) {
        setCatalogError(
          'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY para cargar servicios reales.',
        )
        setLoadingCatalog(false)
        return
      }

      const [servicesResult, staffResult] = await Promise.all([
        supabase
          .from('services')
          .select('id,name,description,duration_minutes,price_cents')
          .eq('is_active', true)
          .order('name'),
        supabase
          .from('staff')
          .select('id,full_name')
          .eq('is_active', true)
          .order('full_name'),
      ])

      if (servicesResult.error || staffResult.error) {
        setCatalogError(
          servicesResult.error?.message ??
            staffResult.error?.message ??
            'No se pudo cargar el catálogo.',
        )
        setLoadingCatalog(false)
        return
      }

      const loadedServices = servicesResult.data ?? []
      const loadedStaff = staffResult.data ?? []

      setServices(loadedServices)
      setStaff(loadedStaff)
      setServiceId((current) => current || loadedServices[0]?.id || '')
      setStaffId((current) => current || loadedStaff[0]?.id || '')
      setCatalogError('')
      setLoadingCatalog(false)
    }

    loadCatalog()
  }, [])

  useEffect(() => {
    if (!supabase) {
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    async function loadAppointments() {
      if (!supabase || !session) {
        setAppointments([])
        return
      }

      const { startIso, endIso } = getWeekRange(weekStart)
      setLoadingAppointments(true)

      const { data, error } = await supabase
        .from('appointments')
        .select(
          'id,starts_at,ends_at,status,customer_name,customer_phone,customer_email,notes,staff:staff_id(full_name),service:service_id(name,duration_minutes)',
        )
        .gte('starts_at', startIso)
        .lt('starts_at', endIso)
        .order('starts_at')

      setLoadingAppointments(false)

      if (error) {
        setAdminStatusError(true)
        setAdminStatusMessage(`No se pudo cargar agenda: ${error.message}`)
        return
      }

      setAdminStatusError(false)
      setAdminStatusMessage('')
      setAppointments(data ?? [])
    }

    loadAppointments()
  }, [session, weekStart])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatusMessage('')
    setIsErrorMessage(false)

    if (!serviceId || !staffId || !date || !time || !customerName || !customerPhone) {
      setIsErrorMessage(true)
      setStatusMessage('Completa fecha, hora, nombre y teléfono.')
      return
    }

    if (!supabase) {
      setIsErrorMessage(true)
      setStatusMessage('Supabase no está configurado todavía en variables VITE_.')
      return
    }

    const startsAt = combineDateTime(date, time)
    if (!startsAt) {
      setIsErrorMessage(true)
      setStatusMessage('Fecha u hora inválidas.')
      return
    }

    setIsSubmitting(true)

    const { data: appointmentId, error } = await supabase.rpc('create_appointment', {
      p_staff_id: staffId,
      p_service_id: serviceId,
      p_starts_at: startsAt,
      p_customer_name: customerName.trim(),
      p_customer_phone: customerPhone.trim(),
      p_customer_email: customerEmail.trim() || null,
      p_notes: notes.trim() || null,
    })

    setIsSubmitting(false)

    if (error) {
      setIsErrorMessage(true)
      setStatusMessage(`No se pudo crear la reserva: ${error.message}`)
      return
    }

    setIsErrorMessage(false)
    setStatusMessage(`Reserva creada correctamente. ID: ${appointmentId}`)
    setDate('')
    setTime('')
    setCustomerName('')
    setCustomerPhone('')
    setCustomerEmail('')
    setNotes('')
  }

  const handleAdminLogin = async (event) => {
    event.preventDefault()
    setAdminStatusMessage('')
    setAdminStatusError(false)

    if (!supabase) {
      setAdminStatusError(true)
      setAdminStatusMessage('Supabase no está configurado todavía en variables VITE_.')
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: adminEmail.trim(),
      password: adminPassword,
    })

    if (error) {
      setAdminStatusError(true)
      setAdminStatusMessage(`No se pudo iniciar sesión: ${error.message}`)
      return
    }

    setAdminPassword('')
    setAdminStatusError(false)
    setAdminStatusMessage('Sesión admin iniciada.')
  }

  const handleAdminLogout = async () => {
    if (!supabase) {
      return
    }
    await supabase.auth.signOut()
    setAppointments([])
    setAdminStatusError(false)
    setAdminStatusMessage('Sesión cerrada.')
  }

  const handleUpdateAppointmentStatus = async (appointmentId, status) => {
    if (!supabase) {
      return
    }

    setUpdatingAppointmentId(appointmentId)
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', appointmentId)

    setUpdatingAppointmentId(null)

    if (error) {
      setAdminStatusError(true)
      setAdminStatusMessage(`No se pudo actualizar estado: ${error.message}`)
      return
    }

    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === appointmentId ? { ...appointment, status } : appointment,
      ),
    )
    setAdminStatusError(false)
    setAdminStatusMessage('Estado de cita actualizado.')
  }

  return (
    <main className="app">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Estética en Málaga</p>
          <h1>Reserva tu cita online en 1 minuto</h1>
          <p>
            Elige servicio, profesional y horario disponible. Confirmación clara
            y experiencia pensada para móvil.
          </p>
          <a className="cta" href="#booking">
            Reservar ahora
          </a>
        </div>
        <div className="hero-media">
          <img src={heroImg} alt="Centro de estética" />
        </div>
      </header>

      <section className="section">
        <h2>Servicios</h2>
        {loadingCatalog && <p>Cargando servicios...</p>}
        {!loadingCatalog && catalogError && <p className="status error">{catalogError}</p>}
        <div className="services-grid">
          {services.map((service) => (
            <article key={service.id} className="card">
              <h3>{service.name}</h3>
              <p>{service.description || 'Servicio profesional en cabina.'}</p>
              <p className="meta">
                {service.duration_minutes} min · {formatPrice(service.price_cents)}
              </p>
            </article>
          ))}
        </div>
        {!loadingCatalog && !catalogError && services.length === 0 && (
          <p>No hay servicios activos cargados todavía.</p>
        )}
      </section>

      <section className="section" id="booking">
        <h2>Reserva tu cita</h2>
        <form className="booking-form" onSubmit={handleSubmit}>
          <label>
            Servicio
            <select
              value={serviceId}
              onChange={(event) => setServiceId(event.target.value)}
              disabled={loadingCatalog || Boolean(catalogError) || services.length === 0}
            >
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} ({service.duration_minutes} min)
                </option>
              ))}
            </select>
          </label>

          <label>
            Profesional
            <select
              value={staffId}
              onChange={(event) => setStaffId(event.target.value)}
              disabled={loadingCatalog || Boolean(catalogError) || staff.length === 0}
            >
              {staff.map((staffMember) => (
                <option key={staffMember.id} value={staffMember.id}>
                  {staffMember.full_name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Fecha
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>

          <label>
            Hora
            <input
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </label>

          <label>
            Nombre y apellidos
            <input
              type="text"
              placeholder="María Pérez"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
            />
          </label>

          <label>
            Teléfono
            <input
              type="tel"
              placeholder="+34 600 000 000"
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
            />
          </label>

          <label>
            Email (opcional)
            <input
              type="email"
              placeholder="maria@email.com"
              value={customerEmail}
              onChange={(event) => setCustomerEmail(event.target.value)}
            />
          </label>

          <label>
            Notas (opcional)
            <textarea
              rows={3}
              placeholder="Detalles de la cita"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>

          <div className="booking-summary">
            <strong>Resumen:</strong>{' '}
            {selectedService
              ? `${selectedService.name} · ${formatPrice(selectedService.price_cents)} · ${selectedService.duration_minutes} min`
              : 'Selecciona un servicio para ver el resumen.'}
          </div>

          <button
            type="submit"
            disabled={
              isSubmitting || loadingCatalog || Boolean(catalogError) || services.length === 0
            }
          >
            {isSubmitting ? 'Enviando...' : 'Solicitar reserva'}
          </button>
          {statusMessage && (
            <p className={`status${isErrorMessage ? ' error' : ''}`}>{statusMessage}</p>
          )}
        </form>
      </section>

      <section className="section" id="admin">
        <h2>Panel admin (MVP)</h2>
        {!session ? (
          <form className="admin-login-form" onSubmit={handleAdminLogin}>
            <label>
              Email admin
              <input
                type="email"
                value={adminEmail}
                onChange={(event) => setAdminEmail(event.target.value)}
                placeholder="admin@tu-dominio.es"
                required
              />
            </label>
            <label>
              Contraseña
              <input
                type="password"
                value={adminPassword}
                onChange={(event) => setAdminPassword(event.target.value)}
                required
              />
            </label>
            <button type="submit">Entrar como admin</button>
          </form>
        ) : (
          <div className="admin-panel">
            <div className="admin-toolbar">
              <p>
                Sesión: <strong>{session.user.email}</strong>
              </p>
              <div className="admin-actions">
                <label>
                  Semana (lunes)
                  <input
                    type="date"
                    value={weekStart}
                    onChange={(event) => setWeekStart(event.target.value)}
                  />
                </label>
                <button type="button" onClick={handleAdminLogout}>
                  Cerrar sesión
                </button>
              </div>
            </div>
            <p className="week-range">Agenda semanal: {formatWeekRange(weekStart)}</p>
            {loadingAppointments && <p>Cargando agenda...</p>}
            {!loadingAppointments && appointments.length === 0 && (
              <p>No hay citas para esta semana.</p>
            )}
            <div className="appointments-list">
              {appointments.map((appointment) => {
                const startsAt = new Date(appointment.starts_at)
                return (
                  <article key={appointment.id} className="appointment-card">
                    <h3>
                      {startsAt.toLocaleDateString('es-ES')} ·{' '}
                      {startsAt.toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </h3>
                    <p>
                      <strong>Cliente:</strong> {appointment.customer_name} (
                      {appointment.customer_phone})
                    </p>
                    <p>
                      <strong>Servicio:</strong> {appointment.service?.name} ·{' '}
                      {appointment.service?.duration_minutes} min
                    </p>
                    <p>
                      <strong>Profesional:</strong> {appointment.staff?.full_name}
                    </p>
                    <p>
                      <strong>Estado:</strong> {appointment.status}
                    </p>
                    <div className="status-actions">
                      <button
                        type="button"
                        disabled={updatingAppointmentId === appointment.id}
                        onClick={() =>
                          handleUpdateAppointmentStatus(appointment.id, 'confirmed')
                        }
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        disabled={updatingAppointmentId === appointment.id}
                        onClick={() =>
                          handleUpdateAppointmentStatus(appointment.id, 'completed')
                        }
                      >
                        Completar
                      </button>
                      <button
                        type="button"
                        className="danger"
                        disabled={updatingAppointmentId === appointment.id}
                        onClick={() =>
                          handleUpdateAppointmentStatus(appointment.id, 'cancelled')
                        }
                      >
                        Cancelar
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        )}
        {adminStatusMessage && (
          <p className={`status${adminStatusError ? ' error' : ''}`}>{adminStatusMessage}</p>
        )}
      </section>
    </main>
  )
}

export default App
