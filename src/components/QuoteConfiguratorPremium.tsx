import { useState } from 'react'
import { Check, Copy, LayoutGrid } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { amount, defaults, euro, packageInfo, serviceInfo } from '@/components/QuoteConfigurator'

type PackageId = 'A' | 'B' | 'C'
type ServiceId = (typeof serviceInfo)[number]['id']

const taglines: Record<PackageId, string> = {
  A: 'Pour cadrer les fondamentaux',
  B: 'Pour aligner et comparer',
  C: 'Pour décider avec confiance',
}

const { prices, packages, mandatory } = defaults
const packageServices = (id: PackageId) => serviceInfo.filter((s) => packages[id][s.id] || mandatory[s.id]).map((s) => s.id)
const totalOf = (ids: ServiceId[]) => amount(prices.uxUiDesign) + ids.reduce((sum, id) => sum + amount(prices[id]), 0)

export default function QuoteConfiguratorPremium() {
  const [packageId, setPackageId] = useState<PackageId | 'custom'>('C')
  const [custom, setCustom] = useState<ServiceId[]>([])
  const [copied, setCopied] = useState(false)

  const selected = packageId === 'custom'
    ? serviceInfo.filter((s) => custom.includes(s.id) || mandatory[s.id]).map((s) => s.id)
    : packageServices(packageId)
  const total = totalOf(selected)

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
    <main className="min-h-screen bg-zinc-50 px-4 py-14 text-zinc-900 sm:py-20">
      <div className="mx-auto w-full max-w-[760px]">
        <header className="mb-10">
          <h1 className="text-[34px] leading-[1.1] font-semibold tracking-[-0.03em]">Application Ticketac</h1>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-zinc-500">
            Choisissez un package, puis ajustez les prestations selon vos besoins.
          </p>
        </header>

        <RadioGroup
          value={packageId === 'custom' ? '' : packageId}
          onValueChange={(v) => setPackageId(v as PackageId)}
          className="mb-12 grid-cols-1 gap-4 sm:grid-cols-3"
          aria-label="Package"
        >
          {packageInfo.map((p) => {
            const active = packageId === p.id
            return (
              <label
                key={p.id}
                htmlFor={`pkg-${p.id}`}
                className={`group relative flex cursor-pointer flex-col gap-5 rounded-xl border p-5 transition-all has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-blue-600/30 ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 shadow-[0_0_0_1px_var(--color-blue-600),0_8px_24px_-12px_rgba(37,99,235,0.35)]'
                    : 'border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium tracking-wide ${active ? 'text-blue-700' : 'text-zinc-400'}`}>Package {p.id}</span>
                  <RadioGroupItem
                    id={`pkg-${p.id}`}
                    value={p.id}
                    className="size-[18px] border-zinc-300 bg-white text-blue-600 data-[state=checked]:border-blue-600 [&_svg]:fill-blue-600"
                  />
                </div>
                <div>
                  <div className="text-[15px] font-semibold tracking-[-0.01em]">{p.name}</div>
                  <div className="mt-1 text-[13px] leading-snug text-zinc-500">{taglines[p.id]}</div>
                </div>
              </label>
            )
          })}
        </RadioGroup>

        <Card className="gap-0 rounded-2xl border-zinc-200 bg-white py-0 shadow-[0_1px_2px_rgba(24,24,27,0.04),0_12px_32px_-16px_rgba(24,24,27,0.12)]">
          <CardHeader className="px-7 pt-7 pb-5">
            <div className="flex items-start justify-between gap-4">
              <div className="grid gap-1.5">
                <CardTitle className="text-base tracking-[-0.01em]">Prestations complémentaires</CardTitle>
                <CardDescription className="text-[13px] text-zinc-500">Choisissez les éléments à inclure dans la mission.</CardDescription>
              </div>
              {packageId === 'custom' && <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">Personnalisé</Badge>}
            </div>
          </CardHeader>
          <Separator className="bg-zinc-200" />
          <CardContent className="px-3 py-2 sm:px-4">
            <ul>
              {serviceInfo.map((service, i) => {
                const Icon = service.icon
                const isSelected = selected.includes(service.id)
                const isMandatory = mandatory[service.id]
                return (
                  <li key={service.id}>
                    {i > 0 && <Separator className="mx-3 w-auto bg-zinc-100" />}
                    <label
                      htmlFor={`svc-${service.id}`}
                      className={`flex items-center gap-4 rounded-lg px-3 py-3.5 transition-colors ${isMandatory ? 'cursor-default' : 'cursor-pointer hover:bg-zinc-50'}`}
                    >
                      <span className={`grid size-10 shrink-0 place-items-center rounded-lg border transition-colors ${isSelected ? 'border-blue-100 bg-blue-50 text-blue-600' : 'border-zinc-200 bg-zinc-50 text-zinc-400'}`}>
                        <Icon size={18} strokeWidth={1.7} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium tracking-[-0.005em]">{service.title}</span>
                        <span className="mt-0.5 block text-[13px] text-zinc-500 tabular-nums">
                          {euro(prices[service.id])}
                          {isMandatory && <span className="ml-2 text-xs text-zinc-400">Obligatoire</span>}
                        </span>
                      </span>
                      <Checkbox
                        id={`svc-${service.id}`}
                        checked={isSelected}
                        disabled={isMandatory}
                        onCheckedChange={() => toggle(service.id)}
                        className="size-[18px] rounded-[5px] border-zinc-300 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white disabled:opacity-60"
                      />
                    </label>
                  </li>
                )
              })}
            </ul>
          </CardContent>
          <Separator className="bg-zinc-200" />
          <CardContent className="flex items-start gap-4 px-7 py-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600"><LayoutGrid size={18} strokeWidth={1.7} /></span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400">Socle de la prestation</div>
              <div className="mt-1 text-sm font-medium">UX/UI Design</div>
              <p className="mt-0.5 text-[13px] leading-relaxed text-zinc-500">Accueil, pages catégories, pages spectacles et parcours de paiement.</p>
            </div>
            <div className="text-sm font-medium tabular-nums">{euro(prices.uxUiDesign)}</div>
          </CardContent>
          <Separator className="bg-zinc-200" />
          <CardFooter className="flex-col items-stretch justify-between gap-4 rounded-b-2xl bg-zinc-50/80 px-7 py-5 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs text-zinc-500">Montant total</div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[26px] leading-tight font-semibold tracking-[-0.03em] tabular-nums">{euro(total)}</span>
                <span className="text-xs text-zinc-500">HT</span>
              </div>
            </div>
            <Button size="lg" className="bg-zinc-900 px-5 text-white hover:bg-zinc-800" onClick={copySelection}>
              {copied ? <Check /> : <Copy />}
              {copied ? 'Copié' : 'Copiez mes choix'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  )
}
