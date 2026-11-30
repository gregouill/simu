import { useState } from 'react'
import { Check, Copy, LayoutGrid } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { defaults, euro, amount, packageInfo, serviceInfo } from '@/components/QuoteConfigurator'

export type Accent = 'bleu' | 'noir'

// Accent palettes (full class strings so Tailwind can see them).
const accents = {
  bleu: {
    ring: 'has-[:focus-visible]:ring-[#2563eb]/30',
    activeCard: 'border-[#2563eb] bg-[#eff6ff] shadow-[0_0_0_1px_#2563eb]',
    activeText: 'text-[#2563eb]',
    radio: "text-[#2563eb] data-[state=checked]:border-[#2563eb] focus-visible:ring-[#2563eb]/30 data-[state=checked]:after:bg-[#2563eb]",
    checkbox: 'data-[state=checked]:border-[#2563eb] data-[state=checked]:bg-[#2563eb]',
    button: 'bg-[#2563eb] hover:bg-[#1d4ed8]',
  },
  noir: {
    ring: 'has-[:focus-visible]:ring-[#09090b]/25',
    activeCard: 'border-[#09090b] bg-zinc-100 shadow-[0_0_0_1px_#09090b]',
    activeText: 'text-[#09090b]',
    radio: "text-[#09090b] data-[state=checked]:border-[#09090b] focus-visible:ring-[#09090b]/25 data-[state=checked]:after:bg-[#09090b]",
    checkbox: 'data-[state=checked]:border-[#09090b] data-[state=checked]:bg-[#09090b]',
    button: 'bg-[#09090b] hover:bg-[#27272a]',
  },
} satisfies Record<Accent, Record<string, string>>

type PackageId = 'A' | 'B' | 'C'
type ServiceId = (typeof serviceInfo)[number]['id']

const { prices, packages, mandatory } = defaults
const packageServices = (id: PackageId) => serviceInfo.filter((s) => packages[id][s.id] || mandatory[s.id]).map((s) => s.id)

// Noir Bleu: light, sharp corners (no radius), black type, accent (blue or black, switchable) only for interactive states.
export default function QuoteConfiguratorNoirBleu({ accent = 'bleu' }: { accent?: Accent }) {
  const a = accents[accent]
  const [packageId, setPackageId] = useState<PackageId | 'custom'>('C')
  const [custom, setCustom] = useState<ServiceId[]>([])
  const [copied, setCopied] = useState(false)

  const selected = packageId === 'custom'
    ? serviceInfo.filter((s) => custom.includes(s.id) || mandatory[s.id]).map((s) => s.id)
    : packageServices(packageId)
  const total = amount(prices.uxUiDesign) + selected.reduce((sum, id) => sum + amount(prices[id]), 0)

  const toggle = (id: ServiceId) => {
    if (mandatory[id]) return
    setCustom(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
    setPackageId('custom')
  }

  const copySelection = async () => {
    const label = packageInfo.find((p) => p.id === packageId)
    const summary = [
      'Proposition Ticketac',
      `Package : ${label ? `${label.id} — ${label.name}` : 'Configuration personnalisée'}`,
      '',
      'Prestations incluses :',
      ...serviceInfo.filter((s) => selected.includes(s.id)).map((s) => `• ${s.title} — ${euro(prices[s.id])}`),
      `• UX/UI Design — ${euro(prices.uxUiDesign)}`,
      '',
      `Total : ${euro(total)} HT`,
    ].join('\n')
    await navigator.clipboard.writeText(summary)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <main className="min-h-screen bg-white px-4 py-10 text-[#09090b] sm:py-20">
      <div className="mx-auto w-full max-w-[760px]">
        <header className="mb-9 sm:mb-14">
          <h1 className="text-[34px] leading-[1.05] font-light tracking-tight sm:text-[44px]">Application Ticketac</h1>
          <p className="mt-3.5 max-w-[480px] text-[15px] leading-relaxed text-zinc-500 sm:text-base sm:leading-[26px]">
            Choisissez un package, puis ajustez les prestations selon vos besoins.
          </p>
        </header>

        <RadioGroup
          value={packageId === 'custom' ? '' : packageId}
          onValueChange={(v) => setPackageId(v as PackageId)}
          className="mb-9 grid-cols-1 gap-3 sm:mb-12 sm:grid-cols-3 sm:gap-4"
          aria-label="Package"
        >
          {packageInfo.map((p) => {
            const active = packageId === p.id
            return (
              <label
                key={p.id}
                htmlFor={`pkg-${p.id}`}
                className={`grid cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border px-5 py-4 transition-colors has-[:focus-visible]:ring-[3px] ${a.ring} sm:gap-y-6 sm:px-6 sm:py-6 ${
                  active
                    ? a.activeCard
                    :  'border-zinc-200 bg-white hover:border-zinc-400'
                }`}
              >
                <span className={`text-xs font-medium tracking-wide ${active ? a.activeText : 'text-zinc-500'}`}>Package {p.id}</span>
                <RadioGroupItem
                  id={`pkg-${p.id}`}
                  value={p.id}
                  className={`relative row-span-2 size-[18px] self-center rounded-none border-zinc-300 bg-white shadow-none sm:row-span-1 sm:self-start [&_svg]:hidden data-[state=checked]:after:absolute data-[state=checked]:after:inset-[4px] data-[state=checked]:after:content-[''] ${a.radio}`}
                />
                <span className="text-[15px] leading-[23px] font-medium tracking-[-0.01em] sm:col-span-2">{p.name}</span>
              </label>
            )
          })}
        </RadioGroup>

        <Card className="gap-0 rounded-none border-[#e6e6e6] bg-white py-0 shadow-none">
          <CardHeader className="gap-1.5 px-5 pt-6 pb-5 sm:px-7 sm:pt-7">
            <CardTitle className="text-base font-medium tracking-[-0.01em]">Prestations complémentaires</CardTitle>
            <CardDescription className="text-[13px] text-zinc-500">Choisissez les éléments à inclure dans la mission.</CardDescription>
          </CardHeader>
          <Separator className="rounded-none bg-zinc-200" />
          <CardContent className="px-2 py-2 sm:px-4">
            <ul>
              {serviceInfo.map((service, i) => {
                const Icon = service.icon
                const isMandatory = mandatory[service.id]
                return (
                  <li key={service.id}>
                    {i > 0 && <div className="px-3"><Separator className="bg-zinc-100" /></div>}
                    <label
                      htmlFor={`svc-${service.id}`}
                      className={`flex items-center gap-3 px-3 py-3.5 sm:gap-4 ${isMandatory ? 'cursor-default' : 'cursor-pointer hover:bg-zinc-50'}`}
                    >
                      <span className="grid size-10 shrink-0 place-items-center border border-zinc-200 bg-zinc-50">
                        <Icon size={18} strokeWidth={1.7} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-5 font-medium tracking-[-0.005em]">{service.title}</span>
                        <span className="mt-0.5 block text-[13px] text-zinc-500 tabular-nums">
                          {euro(prices[service.id])}
                          {isMandatory && <span className="ml-2 text-xs text-zinc-400">Obligatoire</span>}
                        </span>
                      </span>
                      <Checkbox
                        id={`svc-${service.id}`}
                        checked={selected.includes(service.id)}
                        disabled={isMandatory}
                        onCheckedChange={() => toggle(service.id)}
                        className={`size-[18px] shrink-0 rounded-none border-zinc-300 shadow-none data-[state=checked]:text-white ${a.checkbox}`}
                      />
                    </label>
                  </li>
                )
              })}
            </ul>
          </CardContent>
          <Separator className="bg-zinc-200" />
          <CardContent className="flex items-start gap-3 px-5 py-6 sm:gap-4 sm:px-7">
            <span className="grid size-10 shrink-0 place-items-center border border-zinc-200 bg-zinc-50 text-zinc-500"><LayoutGrid size={18} strokeWidth={1.7} /></span>
            <div className="min-w-0 flex-1">
              <div className="mt-1 text-sm leading-5 font-medium">UX/UI Design</div>
              <p className="mt-0.5 text-[13px] leading-[21px] text-zinc-500">Accueil, pages catégories, pages spectacles et parcours de paiement.</p>
            </div>
            <div className="text-sm leading-5 font-medium tabular-nums whitespace-nowrap">{euro(prices.uxUiDesign)}</div>
          </CardContent>
          <Separator className="bg-zinc-200" />
          <CardFooter className="flex-col items-stretch gap-4 bg-zinc-50 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-7">
            <div>
              <div className="text-xs text-zinc-500">Montant total</div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[32px] leading-9 font-medium tracking-[-0.04em] tabular-nums">{euro(total)}</span>
                <span className="text-xs text-zinc-500">HT</span>
              </div>
            </div>
            <Button size="lg" className={`h-11 rounded-none px-5 text-white ${a.button}`} onClick={copySelection}>
              {copied ? <Check /> : <Copy />}
              {copied ? 'Copié' : 'Copiez mes choix'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  )
}
