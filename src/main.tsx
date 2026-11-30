import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Check, CheckCircle2, Copy, Gem, LayoutGrid, Mic, MonitorSmartphone, Presentation, Target, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import './styles.css'

// Configuration unique des prix : tous les montants affichés et calculés en découlent.
const PRICES = {
  uxUiDesign: 12750,
  ticketacInterviews: 12750,
  internalWorkshopParticipation: 2500,
  internalWorkshopFacilitation: 5500,
  competitorInterviews: 12000,
  premiumPositioning: 20000,
  conceptUserTesting: 5000,
} as const

type ServiceId = Exclude<keyof typeof PRICES, 'uxUiDesign'>

const services: { id: ServiceId; title: string; price: number; icon: typeof Mic; mandatory?: boolean }[] = [
  { id: 'ticketacInterviews', title: 'Interviews clients Ticketac', price: PRICES.ticketacInterviews, icon: Mic, mandatory: true },
  { id: 'internalWorkshopParticipation', title: 'Participation aux ateliers internes', price: PRICES.internalWorkshopParticipation, icon: UsersRound },
  { id: 'internalWorkshopFacilitation', title: 'Animation des ateliers internes', price: PRICES.internalWorkshopFacilitation, icon: Presentation },
  { id: 'competitorInterviews', title: 'Interviews clients concurrents', price: PRICES.competitorInterviews, icon: Target },
  { id: 'premiumPositioning', title: 'Étude du positionnement Premium', price: PRICES.premiumPositioning, icon: Gem },
  { id: 'conceptUserTesting', title: 'Tests utilisateurs de concepts', price: PRICES.conceptUserTesting, icon: MonitorSmartphone },
]

const packages = [
  { id: 'A', name: 'Essentiel', description: 'Pour cadrer les fondamentaux', selected: ['ticketacInterviews', 'internalWorkshopParticipation'] as ServiceId[] },
  { id: 'B', name: 'Renforcé', description: 'Pour aligner et comparer', selected: ['ticketacInterviews', 'internalWorkshopFacilitation', 'competitorInterviews'] as ServiceId[] },
  { id: 'C', name: 'Certitude complète', description: 'Pour décider avec confiance', selected: services.map((item) => item.id) },
]

const euro = (amount: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)

function App() {
  const [packageId, setPackageId] = useState('C')
  const [selected, setSelected] = useState<ServiceId[]>(packages[2].selected)
  const [copied, setCopied] = useState(false)
  const total = useMemo(() => PRICES.uxUiDesign + selected.reduce((sum, id) => sum + PRICES[id], 0), [selected])

  const choosePackage = (id: string) => {
    const choice = packages.find((item) => item.id === id)!
    setPackageId(id)
    setSelected(choice.selected)
  }
  const toggle = (id: ServiceId) => {
    if (id === 'ticketacInterviews') return
    setPackageId('custom')
    setSelected((current) => current.includes(id) ? current.filter((service) => service !== id) : [...current, id])
  }
  const copySelection = async () => {
    const label = packages.find((item) => item.id === packageId)
    const summary = [
      'Proposition Ticketac',
      `Package : ${label ? `${label.id} — ${label.name}` : 'Configuration personnalisée'}`,
      '',
      'Prestations incluses :',
      ...services.filter((service) => selected.includes(service.id)).map((service) => `• ${service.title} — ${euro(service.price)}`),
      `• UX/UI Design — ${euro(PRICES.uxUiDesign)}`,
      '',
      `Total : ${euro(total)}`,
    ].join('\n')
    await navigator.clipboard.writeText(summary)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return <main>
    <section className="workspace">
      <div className="config-column">
        <div className="section-heading"><div><p className="eyebrow">CONFIGURATION</p><h1>Votre proposition</h1><p className="intro">Sélectionnez un package, puis ajustez les prestations si besoin.</p></div></div>
        <div className="package-grid">
          {packages.map((item) => <Button variant="outline" className={`package-card ${packageId === item.id ? 'active' : ''}`} onClick={() => choosePackage(item.id)} key={item.id}>
            <span className="package-letter">{item.id}</span><div><strong>{item.name}</strong><small>{item.description}</small></div>{packageId === item.id && <CheckCircle2 className="package-check" size={18} />}
          </Button>)}
        </div>

        <div className="services-head"><div><h2>Prestations complémentaires</h2><p>Choisissez les éléments à inclure dans la mission.</p></div></div>
        <div className="service-list">
          {services.map((service) => {
            const Icon = service.icon
            const isSelected = selected.includes(service.id)
            return <Card key={service.id} className={`service-row ${isSelected ? 'selected' : ''}`} role="checkbox" aria-checked={isSelected} tabIndex={0} onClick={() => toggle(service.id)} onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); toggle(service.id) } }}>
              <span className="icon-box"><Icon size={19} strokeWidth={1.8} /></span>
              <span className="service-content"><strong>{service.title}</strong><small>{euro(service.price)}{service.mandatory && ' · Obligatoire'}</small></span>
              <Checkbox checked={isSelected} disabled={service.mandatory} aria-label={`Inclure ${service.title}`} onClick={(event) => event.stopPropagation()} onCheckedChange={() => toggle(service.id)} />
            </Card>
          })}
        </div>

        <Card className="foundation">
          <h2>Socle de la prestation</h2>
          <div className="foundation-top"><span className="foundation-icon"><LayoutGrid size={23} /></span><div><h3>UX/UI Design</h3><p>Accueil, pages catégories, pages spectacles et parcours de paiement.</p></div><strong>{euro(PRICES.uxUiDesign)}</strong></div>
        </Card>
        <Card className="bottom-bar"><div><span>Montant total</span><strong>{euro(total)}</strong><small>HT</small></div><Button size="sm" className="copy-button" onClick={copySelection}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? 'Copié' : 'Copier ma sélection'}</Button></Card>
      </div>
    </section>
  </main>
}

createRoot(document.getElementById('root')!).render(<App />)
