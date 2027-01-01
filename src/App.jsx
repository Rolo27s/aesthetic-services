import { useMemo, useState } from 'react'
import heroImg from './assets/hero.png'
import './App.css'

const SERVICES = [
  {
    id: 'corte-mujer',
    name: 'Corte Mujer',
    durationMinutes: 45,
    priceCents: 2500,
    description: 'Corte personalizado con asesoramiento de estilo.',
  },
  {
    id: 'color-raiz',
    name: 'Color Raíz',
    durationMinutes: 90,
    priceCents: 3800,
    description: 'Aplicación de color en raíz y acabado suave.',
  },
  {
    id: 'peinado-evento',
    name: 'Peinado Evento',
    durationMinutes: 60,
    priceCents: 3200,
    description: 'Peinado de larga duración para eventos especiales.',
  },
]

const STAFF = [
  { id: 'laura-martin', name: 'Laura Martín' },
  { id: 'ana-gomez', name: 'Ana Gómez' },
]

function formatPrice(cents) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

function App() {
  const [serviceId, setServiceId] = useState(SERVICES[0].id)
  const [staffId, setStaffId] = useState(STAFF[0].id)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  const selectedService = useMemo(
    () => SERVICES.find((service) => service.id === serviceId) ?? SERVICES[0],
    [serviceId],
  )

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!date || !time || !customerName || !customerPhone) {
      setStatusMessage('Completa fecha, hora, nombre y teléfono.')
      return
    }

    setStatusMessage(
      'Reserva preparada en UI. Siguiente paso: conectar este formulario al RPC create_appointment de Supabase.',
    )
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
        <div className="services-grid">
          {SERVICES.map((service) => (
            <article key={service.id} className="card">
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <p className="meta">
                {service.durationMinutes} min · {formatPrice(service.priceCents)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="booking">
        <h2>Reserva tu cita</h2>
        <form className="booking-form" onSubmit={handleSubmit}>
          <label>
            Servicio
            <select
              value={serviceId}
              onChange={(event) => setServiceId(event.target.value)}
            >
              {SERVICES.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} ({service.durationMinutes} min)
                </option>
              ))}
            </select>
          </label>

          <label>
            Profesional
            <select
              value={staffId}
              onChange={(event) => setStaffId(event.target.value)}
            >
              {STAFF.map((staff) => (
                <option key={staff.id} value={staff.id}>
                  {staff.name}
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
            <strong>Resumen:</strong> {selectedService.name} ·{' '}
            {formatPrice(selectedService.priceCents)} · {selectedService.durationMinutes}{' '}
            min
          </div>

          <button type="submit">Solicitar reserva</button>
          {statusMessage && <p className="status">{statusMessage}</p>}
        </form>
      </section>
    </main>
  )
}

export default App
