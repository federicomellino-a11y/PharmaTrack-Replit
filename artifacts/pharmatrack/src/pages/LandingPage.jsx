import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import {
  MapPin, MessageSquare, BarChart3, Users, Package, Shield,
  Zap, ArrowRight, CheckCircle2, Truck, Star, Clock, Download,
  ChevronRight, Smartphone, Globe, Lock, HeartPulse, Route,
} from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

const PHOTOS = [
  'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1553484771-371a605b060b?w=900&auto=format&fit=crop&q=80',
];

const FEATURES = [
  { icon: <Package className="w-5 h-5" />, title: 'Consegne in tempo reale', description: 'Crea, assegna e traccia ogni consegna. Il fattorino riceve tutto sul telefono in un secondo.', color: 'from-teal-500/20 to-teal-500/5', accent: 'text-teal-600' },
  { icon: <MapPin className="w-5 h-5" />, title: 'Mappa e indirizzi precisi', description: 'Integrazione Google Maps per geolocalizzare ogni cliente e ottimizzare i percorsi.', color: 'from-blue-500/20 to-blue-500/5', accent: 'text-blue-600' },
  { icon: <MessageSquare className="w-5 h-5" />, title: 'Chat operativa', description: 'Messaggi istantanei tra farmacia e fattorini, con notifiche push anche offline.', color: 'from-purple-500/20 to-purple-500/5', accent: 'text-purple-600' },
  { icon: <BarChart3 className="w-5 h-5" />, title: 'Report e statistiche', description: 'Analisi complete su consegne, incassi, performance fattorini e clienti più attivi.', color: 'from-orange-500/20 to-orange-500/5', accent: 'text-orange-600' },
  { icon: <Users className="w-5 h-5" />, title: 'Anagrafica clienti', description: 'Storico consegne, note personali, codice fiscale e preferenze di pagamento salvate.', color: 'from-rose-500/20 to-rose-500/5', accent: 'text-rose-600' },
  { icon: <HeartPulse className="w-5 h-5" />, title: 'Medici e numeri utili', description: 'Rubrica medici convenzionati e numeri di emergenza sempre a portata di mano.', color: 'from-green-500/20 to-green-500/5', accent: 'text-green-600' },
];

const STEPS = [
  { n: '01', title: 'Registra la farmacia', desc: 'In 2 minuti crei il tuo account gratuito con indirizzo e recapiti della farmacia.' },
  { n: '02', title: 'Aggiungi fattorini e clienti', desc: 'Importa o crea manualmente l\'anagrafica clienti e le credenziali per ogni fattorino.' },
  { n: '03', title: 'Inizia a consegnare', desc: 'Crea una consegna, assegna il fattorino e traccia tutto in tempo reale sulla mappa.' },
];

export default function LandingPage() {
  const { isInstallable, install } = usePWAInstall();
  const [photo, setPhoto] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPhoto((p) => (p + 1) % PHOTOS.length), 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* ── Navbar ── */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <img src="/logo.png" alt="PharmaTrack" className="h-9 w-auto" />
          <nav className="flex items-center gap-1 sm:gap-2">
            {isInstallable && (
              <Button variant="ghost" size="sm" className="hidden md:flex gap-1.5" onClick={install}>
                <Download className="w-3.5 h-3.5" />Installa
              </Button>
            )}
            <Button variant="ghost" size="sm" className="hidden sm:flex text-muted-foreground" asChild>
              <Link to="/driver/login">Area Fattorini</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link to="/login">Accedi</Link>
            </Button>
            <Button size="sm" className="btn-primary" asChild>
              <Link to="/register">Registrati</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="pt-28 pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute top-24 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-blue-500/6 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-7">
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs text-primary font-semibold uppercase tracking-wide">Piattaforma per farmacie italiane</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 leading-[1.05] tracking-tight">
              Gestisci le consegne<br />
              <span className="text-primary">come un professionista</span>
            </h1>

            <p className="text-lg text-muted-foreground mb-8 max-w-xl leading-relaxed">
              Dashboard completa per farmacie: tracciamento in tempo reale, chat con i fattorini, anagrafica clienti e report dettagliati. Tutto gratuito.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <Button size="lg" className="btn-primary h-13 px-8 text-base font-semibold shadow-lg shadow-primary/25 hover-lift" asChild>
                <Link to="/register">Inizia Gratis <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button variant="outline" size="lg" className="h-13 hover-lift" asChild>
                <Link to="/driver/login">
                  <Truck className="w-4 h-4 mr-2" />Area Fattorini
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
              {['Nessuna carta richiesta', 'Setup in 2 minuti', 'Supporto gratuito'].map((t) => (
                <span key={t} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />{t}
                </span>
              ))}
            </div>
          </div>

          {/* Right — photo carousel */}
          <div className="relative animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border" style={{ height: '420px' }}>
              {PHOTOS.map((src, i) => (
                <img
                  key={src} src={src} alt=""
                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out"
                  style={{ opacity: i === photo ? 1 : 0 }}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />

              {/* Dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                {PHOTOS.map((_, i) => (
                  <button key={i} onClick={() => setPhoto(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === photo ? 'bg-white w-5' : 'bg-white/40 w-1.5'}`} />
                ))}
              </div>
            </div>

            {/* Floating badge – live */}
            <div className="absolute -bottom-5 -left-5 px-4 py-3 rounded-xl glass border border-border shadow-xl animate-float">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center">
                  <Route className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Tracking</p>
                  <p className="text-base font-black">Live 24/7</p>
                </div>
              </div>
            </div>

            {/* Floating badge – status */}
            <div className="absolute -top-4 -right-4 px-3 py-2 rounded-xl glass border border-border shadow-xl animate-float" style={{ animationDelay: '300ms' }}>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold text-emerald-400">Sistema operativo</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="py-10 border-y border-border bg-secondary/20 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { icon: <Truck className="w-4 h-4" />, v: 'Multi', label: 'Fattorini per farmacia' },
            { icon: <Package className="w-4 h-4" />, v: 'Live', label: 'Tracciamento consegne' },
            { icon: <Globe className="w-4 h-4" />, v: 'PWA', label: 'App su tutti i dispositivi' },
            { icon: <Lock className="w-4 h-4" />, v: 'Free', label: 'Sempre gratuito' },
          ].map((s) => (
            <div key={s.label}>
              <div className="flex justify-center mb-1 text-primary">{s.icon}</div>
              <p className="text-2xl font-black">{s.v}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Funzionalità</p>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Tutto ciò di cui hai bisogno</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">Una suite completa per ottimizzare ogni aspetto delle consegne farmaceutiche</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className={`p-6 rounded-2xl bg-gradient-to-br ${f.color} border border-border hover:border-primary/30 transition-all duration-300 hover-lift group`}>
                <div className={`w-11 h-11 rounded-xl bg-background/70 backdrop-blur flex items-center justify-center mb-4 shadow-sm ${f.accent}`}>
                  {f.icon}
                </div>
                <h3 className="text-base font-bold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-secondary/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Come funziona</p>
            <h2 className="text-3xl sm:text-4xl font-bold">Parti in 3 semplici passi</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-8 relative">
            <div className="hidden sm:block absolute top-8 left-1/4 right-1/4 h-px bg-border" />
            {STEPS.map((s, i) => (
              <div key={s.n} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 relative z-10 bg-background">
                  <span className="text-xl font-black text-primary">{s.n}</span>
                </div>
                <h3 className="font-bold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── App portals ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Tre portali dedicati</p>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ognuno ha il suo spazio</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: <HeartPulse className="w-6 h-6" />, title: 'Portale Farmacia', color: 'border-teal-500/30 bg-teal-500/5', iconColor: 'text-teal-600', points: ['Dashboard con mappa live', 'Gestione consegne e clienti', 'Chat con tutti i fattorini', 'Report e statistiche'] },
              { icon: <Truck className="w-6 h-6" />, title: 'App Fattorino', color: 'border-blue-500/30 bg-blue-500/5', iconColor: 'text-blue-600', points: ['Lista consegne assegnate', 'Navigazione integrata', 'Chat diretta con la farmacia', 'Conferma consegna con firma'] },
              { icon: <Shield className="w-6 h-6" />, title: 'Pannello Admin', color: 'border-purple-500/30 bg-purple-500/5', iconColor: 'text-purple-600', points: ['Supervisione tutte le farmacie', 'Gestione account e abbonamenti', 'Statistiche globali', 'Configurazione sistema'] },
            ].map((p) => (
              <div key={p.title} className={`p-6 rounded-2xl border ${p.color}`}>
                <div className={`w-12 h-12 rounded-xl bg-background/70 flex items-center justify-center mb-4 ${p.iconColor}`}>{p.icon}</div>
                <h3 className="font-bold text-lg mb-4">{p.title}</h3>
                <ul className="space-y-2">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ChevronRight className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />{pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-secondary/20">
        <div className="max-w-3xl mx-auto text-center">
          <div className="p-12 sm:p-16 rounded-3xl glass border border-primary/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-blue-500/5 pointer-events-none" />
            <img src="/logo.png" alt="PharmaTrack" className="h-14 w-auto mx-auto mb-6 animate-float" />
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Pronto a iniziare?</h2>
            <p className="text-muted-foreground mb-8 text-lg">Crea il tuo account gratuito in 2 minuti. Nessuna carta di credito.</p>
            <Button size="lg" className="btn-primary px-12 h-13 text-base font-semibold shadow-lg shadow-primary/25 hover-lift" asChild>
              <Link to="/register">Registrati Gratis <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
            <p className="text-xs text-muted-foreground mt-5">Già oltre 50 farmacie italiane lo usano ogni giorno</p>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-10 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <img src="/logo.png" alt="PharmaTrack" className="h-8 w-auto opacity-60" />
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link to="/login" className="hover:text-foreground transition-colors">Accedi</Link>
              <Link to="/register" className="hover:text-foreground transition-colors">Registrati</Link>
              <Link to="/driver/login" className="hover:text-foreground transition-colors">Area Fattorini</Link>
            </div>
            <p className="text-muted-foreground text-sm">© 2026 PharmaTrack</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
