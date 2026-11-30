import { createRoot } from 'react-dom/client'
import App from '@/App'
import QuoteConfiguratorPremium from '@/components/QuoteConfiguratorPremium'
import './styles.css'

// "/" = version switcher (Noir Bleu / Original), "/premium" = earlier premium exploration
const Page = window.location.pathname.startsWith('/premium') ? QuoteConfiguratorPremium : App

createRoot(document.getElementById('root')!).render(<Page />)
