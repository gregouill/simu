import { useState } from 'react'
import QuoteConfigurator from '@/components/QuoteConfigurator'
import QuoteConfiguratorNoirBleu, { type Accent } from '@/components/QuoteConfiguratorNoirBleu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Version = 'noir' | 'original'

const readAccent = (): Accent =>
  new URLSearchParams(window.location.search).get('a') === 'noir' ? 'noir' : 'bleu'

const readVersion = (): Version =>
  new URLSearchParams(window.location.search).get('v') === 'original' ? 'original' : 'noir'

// Version switcher: "Noir Bleu" (new design) vs "Original" (the previous app, kept untouched).
export default function App() {
  const [version, setVersion] = useState<Version>(readVersion)

  const [accent, setAccent] = useState<Accent>(readAccent)

  const setParam = (key: string, value: string) => {
    const url = new URL(window.location.href)
    url.searchParams.set(key, value)
    window.history.replaceState(null, '', url)
  }

  const change = (next: string) => {
    setVersion(next as Version)
    setParam('v', next)
  }

  const changeAccent = (next: string) => {
    setAccent(next as Accent)
    setParam('a', next)
  }

  return (
    <>
      <div className="sticky top-0 z-50 flex items-center justify-center gap-3 border-b border-zinc-200 bg-white/90 px-4 py-2 backdrop-blur">
        <span className="text-xs text-zinc-500">Version</span>
        <Tabs value={version} onValueChange={change}>
          <TabsList className="h-8 rounded-md bg-zinc-100 p-[3px]">
            <TabsTrigger value="noir" className="px-3 text-xs data-[state=active]:bg-white data-[state=active]:text-zinc-900">Noir Bleu</TabsTrigger>
            <TabsTrigger value="original" className="px-3 text-xs data-[state=active]:bg-white data-[state=active]:text-zinc-900">Original</TabsTrigger>
          </TabsList>
        </Tabs>
        {version === 'noir' && (
          <>
            <span className="ml-3 text-xs text-zinc-500">Accent</span>
            <Tabs value={accent} onValueChange={changeAccent}>
              <TabsList className="h-8 rounded-md bg-zinc-100 p-[3px]">
                <TabsTrigger value="bleu" className="gap-1.5 px-3 text-xs data-[state=active]:bg-white data-[state=active]:text-zinc-900">
                  <span className="size-2.5 rounded-full bg-[#2563eb]" />Bleu
                </TabsTrigger>
                <TabsTrigger value="noir" className="gap-1.5 px-3 text-xs data-[state=active]:bg-white data-[state=active]:text-zinc-900">
                  <span className="size-2.5 rounded-full bg-[#09090b]" />Noir
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </>
        )}
      </div>
      {version === 'noir' ? <QuoteConfiguratorNoirBleu accent={accent} /> : <QuoteConfigurator />}
    </>
  )
}
