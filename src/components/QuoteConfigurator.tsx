import { useState } from 'react'
import { Check, Copy, Gem, LayoutGrid, Mic, MonitorSmartphone, Presentation, Target, UsersRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'

type ServiceId =
  | 'ticketacInterviews'
  | 'internalWorkshopParticipation'
  | 'internalWorkshopFacilitation'
  | 'competitorInterviews'
  | 'premiumPositioning'
  | 'conceptUserTesting'
type PackageId = 'A' | 'B' | 'C'
type PriceValue = number | string
type ServicePrices = Record<ServiceId, PriceValue>
type PackageInclusions = Record<PackageId, Record<ServiceId, boolean>>
type MandatoryServices = Record<ServiceId, boolean>

export type QuoteConfiguratorProps = {
  prices: ServicePrices & { uxUiDesign: PriceValue }
  packages: PackageInclusions
  mandatory: MandatoryServices
}

export const serviceInfo: { id: ServiceId; title: string; icon: typeof Mic }[] = [
  { id: 'ticketacInterviews', title: 'Interviews clients Ticketac', icon: Mic },
  { id: 'internalWorkshopParticipation', title: 'Participation aux ateliers internes', icon: UsersRound },
  { id: 'internalWorkshopFacilitation', title: 'Animation des ateliers internes', icon: Presentation },
  { id: 'competitorInterviews', title: 'Interviews clients concurrents', icon: Target },
  { id: 'premiumPositioning', title: 'Étude du positionnement Premium', icon: Gem },
  { id: 'conceptUserTesting', title: 'Tests utilisateurs de concepts', icon: MonitorSmartphone },
]

export const packageInfo: { id: PackageId; name: string }[] = [
  { id: 'A', name: 'Essentiel' },
  { id: 'B', name: 'Renforcé' },
  { id: 'C', name: 'Certitude complète' },
]

export const defaults: QuoteConfiguratorProps = {
  prices: {
    uxUiDesign: 12750,
    ticketacInterviews: 12750,
    internalWorkshopParticipation: 2500,
    internalWorkshopFacilitation: 5500,
    competitorInterviews: 12000,
    premiumPositioning: 20000,
    conceptUserTesting: 5000,
  },
  packages: {
    A: {
      ticketacInterviews: true,
      internalWorkshopParticipation: true,
      internalWorkshopFacilitation: false,
      competitorInterviews: false,
      premiumPositioning: false,
      conceptUserTesting: false,
    },
    B: {
      ticketacInterviews: true,
      internalWorkshopParticipation: false,
      internalWorkshopFacilitation: true,
      competitorInterviews: true,
      premiumPositioning: false,
      conceptUserTesting: false,
    },
    C: {
      ticketacInterviews: true,
      internalWorkshopParticipation: true,
      internalWorkshopFacilitation: true,
      competitorInterviews: true,
      premiumPositioning: true,
      conceptUserTesting: true,
    },
  },
  mandatory: {
    ticketacInterviews: true,
    internalWorkshopParticipation: false,
    internalWorkshopFacilitation: false,
    competitorInterviews: false,
    premiumPositioning: false,
    conceptUserTesting: false,
  },
}

export const amount = (value: PriceValue) => {
  const parsed = Number(String(value).trim().replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}
export const euro = (value: PriceValue) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount(value))
const configuredSelection = (id: PackageId, config: QuoteConfiguratorProps) =>
  serviceInfo.filter((service) => config.packages[id][service.id] || config.mandatory[service.id]).map((service) => service.id)

export default function QuoteConfigurator(props: Partial<QuoteConfiguratorProps>) {
  const config = {
    prices: { ...defaults.prices, ...props.prices },
    packages: {
      A: { ...defaults.packages.A, ...props.packages?.A },
      B: { ...defaults.packages.B, ...props.packages?.B },
      C: { ...defaults.packages.C, ...props.packages?.C },
    },
    mandatory: { ...defaults.mandatory, ...props.mandatory },
  }
  const [packageId, setPackageId] = useState<PackageId | 'custom'>('C')
  const [customSelection, setCustomSelection] = useState<ServiceId[]>([])
  const selected = packageId === 'custom'
    ? serviceInfo.filter((service) => customSelection.includes(service.id) || config.mandatory[service.id]).map((service) => service.id)
    : configuredSelection(packageId, config)
  const [copied, setCopied] = useState(false)
  const total = amount(config.prices.uxUiDesign) + selected.reduce((sum, id) => sum + amount(config.prices[id]), 0)

  const choosePackage = (id: PackageId) => {
    setPackageId(id)
  }
  const toggle = (id: ServiceId) => {
    if (config.mandatory[id]) return
    setPackageId('custom')
    setCustomSelection((current) => {
      const currentSelection = packageId === 'custom' ? current : selected
      return currentSelection.includes(id) ? currentSelection.filter((service) => service !== id) : [...currentSelection, id]
    })
  }
  const copySelection = async () => {
    const label = packageInfo.find((item) => item.id === packageId)
    const summary = [
      'Proposition Ticketac',
      `Package : ${label ? `${label.id} — ${label.name}` : 'Configuration personnalisée'}`,
      '',
      'Prestations incluses :',
      ...serviceInfo.filter((service) => selected.includes(service.id)).map((service) => `• ${service.title} — ${euro(config.prices[service.id])}`),
      `• UX/UI Design — ${euro(config.prices.uxUiDesign)}`,
      '',
      `Total : ${euro(total)}`,
    ].join('\n')
    await navigator.clipboard.writeText(summary)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return <main className="min-h-screen bg-[#fafafa] bg-[radial-gradient(at_50%_0%,rgb(255,255,255)_0px,rgb(250,250,249)_66%)] px-4 py-12 sm:py-20">
    <div className="mx-auto w-full max-w-[760px]">
      <header className="mb-10">
        <h1 className="text-[34px] leading-[37px] font-normal tracking-[-0.03em] text-[#18181b]">Application Ticketac</h1>
        <p className="mt-3 max-w-[517px] text-[15px] leading-6 text-[#71717b]">Choisissez un package, puis ajustez les prestations selon vos besoins.</p>
      </header>

      <div className="mb-12 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Package">
        {packageInfo.map((item) => {
          const active = packageId === item.id
          return <button
            type="button"
            role="radio"
            aria-checked={active}
            key={item.id}
            onClick={() => choosePackage(item.id)}
            className={`flex flex-col gap-5 rounded-xl border px-5 py-5 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/30 ${active ? 'border-[#155dfc] bg-[#eff6ffb3] shadow-[0_0_0_1px_#155dfc,0_8px_24px_-12px_rgba(37,99,235,0.35)]' : 'border-[#e4e4e7] bg-white hover:border-[#a1a1aa]'}`}
          >
            <span className="flex items-center justify-between">
              <span className={`text-xs font-medium tracking-[0.025em] ${active ? 'text-[#1447e6]' : 'text-[#9f9fa9]'}`}>Package {item.id}</span>
              <span className={`grid size-[18px] place-items-center rounded-full border bg-white shadow-[0_1px_2px_#0000000d] ${active ? 'border-[#155dfc]' : 'border-[#d4d4d8]'}`}>
                {active && <span className="size-2.5 rounded-full bg-[#155dfc]" />}
              </span>
            </span>
            <span className="text-[15px] leading-[23px] font-semibold tracking-[-0.01em] text-[#18181b]">{item.name}</span>
          </button>
        })}
      </div>

      <Card className="gap-0 rounded-2xl border-[#e4e4e7] bg-white py-0 shadow-[0_1px_2px_#18181b0a,0_12px_32px_-16px_#18181b1f]">
        <div className="px-7 pt-7 pb-5">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.01em] text-[#292524]">Prestations complémentaires</h2>
          <p className="mt-1.5 text-[13px] leading-5 text-[#71717b]">Choisissez les éléments à inclure dans la mission.</p>
        </div>
        <div className="h-px w-full bg-[#e4e4e7]" />
        <ul className="px-4 py-2">
          {serviceInfo.map((service, index) => {
            const Icon = service.icon
            const isSelected = selected.includes(service.id)
            const isMandatory = config.mandatory[service.id]
            return <li key={service.id}>
              {index > 0 && <div className="mx-3 h-px bg-[#f4f4f5]" />}
              <div
                role="checkbox"
                aria-checked={isSelected}
                aria-disabled={isMandatory}
                tabIndex={0}
                onClick={() => toggle(service.id)}
                onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); toggle(service.id) } }}
                className={`flex w-full items-center gap-4 rounded-lg px-3 py-3.5 outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/30 ${isMandatory ? 'cursor-default' : 'cursor-pointer hover:bg-[#fafafa]'}`}
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-lg border transition-colors ${isSelected ? 'border-[#dbeafe] bg-[#eff6ff] text-[#155dfc]' : 'border-[#e4e4e7] bg-[#fafafa] text-[#a1a1aa]'}`}>
                  <Icon size={18} strokeWidth={1.7} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-5 font-medium tracking-[-0.005em] text-[#292524]">{service.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-[#71717b] tabular-nums">
                    {euro(config.prices[service.id])}
                    {isMandatory && <span className="ml-2 text-xs text-[#9f9fa9]">Obligatoire</span>}
                  </span>
                </span>
                <Checkbox
                  checked={isSelected}
                  disabled={isMandatory}
                  aria-label={`Inclure ${service.title}`}
                  onClick={(event) => event.stopPropagation()}
                  onCheckedChange={() => toggle(service.id)}
                  className="size-[18px] rounded-[5px] border-[#d4d4d8] bg-white shadow-[0_1px_2px_#0000000d] data-[state=checked]:border-[#155dfc] data-[state=checked]:bg-[#155dfc] data-[state=checked]:text-white disabled:opacity-60"
                />
              </div>
            </li>
          })}
        </ul>
        <div className="h-px w-full bg-[#e4e4e7]" />
        <div className="flex items-start gap-4 px-7 py-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#e4e4e7] bg-[#fafafa] text-[#71717b]"><LayoutGrid size={18} strokeWidth={1.7} /></span>
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] leading-[17px] font-medium tracking-[0.16em] text-[#9f9fa9] uppercase">Socle de la prestation</span>
            <span className="mt-1 block text-sm leading-5 font-medium text-[#292524]">UX/UI Design</span>
            <p className="mt-0.5 text-[13px] leading-[21px] text-[#71717b]">Accueil, pages catégories, pages spectacles et parcours de paiement.</p>
          </div>
          <span className="text-sm leading-5 font-medium whitespace-nowrap text-[#292524] tabular-nums">{euro(config.prices.uxUiDesign)}</span>
        </div>
        <div className="h-px w-full bg-[#e4e4e7]" />
        <div className="flex flex-col gap-4 rounded-b-2xl bg-[#fafafacc] px-7 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="block text-xs leading-4 text-[#71717b]">Montant total</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[26px] leading-[33px] font-semibold tracking-[-0.03em] text-[#292524] tabular-nums">{euro(total)}</span>
              <span className="text-xs leading-4 text-[#71717b]">HT</span>
            </div>
          </div>
          <Button className="h-10 rounded-md bg-[#18181b] px-4 text-sm font-normal text-white hover:bg-[#27272a]" onClick={copySelection}>
            {copied ? <Check size={16} strokeWidth={2} /> : <Copy size={16} strokeWidth={2} />}
            {copied ? 'Copié' : 'Copier ma sélection'}
          </Button>
        </div>
      </Card>
    </div>
  </main>
}
