import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { MapPin, MessageSquare, BarChart3, Users, Package, Shield, Zap, ArrowRight, CheckCircle2, Truck, Star, Clock, TrendingUp, Download } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

const PHOTOS = [
  'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?w=900&auto=format&fit=crop&q=80',
];

export default function LandingPage() {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [currentPhoto, setCurrentPhoto] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrentPhoto((p) => (p + 1) % PHOTOS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const features = [
    { icon: <Package className="w-6 h-6" />, title: 'Gestione Consegne', description: 'Crea e traccia consegne in tempo reale con un click', color: 'from-teal-500/20 to-teal-500/5' },
    { icon: <MapPin className="w-6 h-6" />, title: 'Indirizzi verificati', description: 'Salva clienti e farmacie con indirizzi puliti e punti mappa più precisi', color: 'from-blue-500/20 to-blue-500/5' },
    { icon: <MessageSquare className="w-6 h-6" />, title: 'Chat Integrata', description: 'Comunica in tempo reale con tutti i fattorini', color: 'from-purple-500/20 to-purple-500/5' },
    { icon: <BarChart3 className="w-6 h-6" />, title: 'Statistiche', description: 'Analizza le performance con grafici dettagliati', color: 'from-orange-500/20 to-orange-500/5' },
    { icon: <Users className="w-6 h-6" />, title: 'Anagrafica Clienti', description: 'Gestisci clienti con storico e preferenze', color: 'from-rose-500/20 to-rose-500/5' },
    { icon: <Shield className="w-6 h-6" />, title: '100% Gratuito', description: 'Nessun abbonamento, nessuna carta richiesta', color: 'from-green-500/20 to-green-500/5' },
  ];

  const stats = [
    { icon: <Truck className="w-5 h-5" />, value: 'Smart', label: 'Operatività fattorini' },
    { icon: <Package className="w-5 h-5" />, value: 'Smart', label: 'Gestione consegne' },
    { icon: <Star className="w-5 h-5" />, value: 'Chat', label: 'Comunicazione integrata' },
    { icon: <Clock className="w-5 h-5" />, value: 'Gratis', label: 'Attivazione senza abbonamento' },
  ];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <header className="fixed top-0 left-0 right-0 z-40 glass border-b border-border/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <img src="/logo.png" alt="PharmaTrack" className="h-10 w-auto" />
            <div className="flex items-center gap-2">
              {isInstallable && (
                <Button variant="ghost" size="sm" className="hidden sm:flex text-sm" onClick={() => install()}>
                  <Download className="w-4 h-4 mr-2" />Installa app
                </Button>
              )}
              {isInstalled && (
                <span className="hidden sm:inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600">
                  App installabile attiva
                </span>
              )}
              <Button variant="ghost" asChild className="hidden sm:flex text-sm">
                <Link to="/driver/login">Area Fattorini</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/login">Accedi</Link>
              </Button>
              <Button size="sm" className="btn-primary" asChild>
                <Link to="/register">Registrati</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <section className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-blue-500/8 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-sm text-primary font-semibold">Piattaforma operativa per farmacie</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 leading-tight tracking-tight">
                Consegne <span className="text-primary">semplici</span><br />per la tua farmacia
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-xl leading-relaxed">
                Gestisci ordini, monitoraggio live e comunicazioni operative in un'unica dashboard pensata per le farmacie.
              </p>
              <div className="flex flex-wrap gap-3 mb-8">
                <Button size="lg" className="btn-primary px-8 h-12 text-base font-semibold shadow-lg shadow-primary/25 hover-lift" asChild>
                  <Link to="/register">Inizia Gratis <ArrowRight className="w-4 h-4 ml-2" /></Link>
                </Button>
                <Button variant="outline" size="lg" className="h-12 hover-lift" asChild>
                  <Link to="/driver/login">Sono un Fattorino</Link>
                </Button>
                {isInstallable && (
                  <Button variant="secondary" size="lg" className="h-12 hover-lift" onClick={() => install()}>
                    <Download className="w-4 h-4 mr-2" />Installa app
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
                {['Nessuna carta richiesta', 'Attivazione guidata', 'Supporto gratuito'].map((t) => (
                  <span key={t} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />{t}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative animate-fade-in-up delay-300">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border hero-img-overlay" style={{ height: '400px' }}>
                {PHOTOS.map((src, i) => (
                  <img key={src} src={src} alt="Pharmacy" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000" style={{ opacity: i === currentPhoto ? 1 : 0 }} />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent"></div>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {PHOTOS.map((_, i) => (
                    <button key={i} onClick={() => setCurrentPhoto(i)} className={`h-2 rounded-full transition-all ${i === currentPhoto ? 'bg-primary w-6' : 'bg-white/40 w-2'}`} />
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-5 -left-5 p-4 rounded-xl glass border border-border shadow-xl animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Monitoraggio</p>
                    <p className="text-2xl font-black">Live</p>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 p-3 rounded-xl glass border border-border shadow-xl animate-float delay-300">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                  <span className="text-xs font-medium text-green-400">Chat operativa e setup rapido</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 px-4 border-y border-border bg-secondary/20">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <div key={i} className="text-center">
              <div className="flex justify-center mb-2 text-primary">{s.icon}</div>
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Tutto ciò di cui hai bisogno</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">Una suite completa per ottimizzare ogni aspetto delle consegne</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className={`p-6 rounded-2xl bg-gradient-to-br ${f.color} border border-border hover:border-primary/40 transition-all duration-300 hover-lift`}>
                <div className="w-12 h-12 rounded-xl bg-background/60 backdrop-blur flex items-center justify-center mb-4 text-primary shadow-sm">{f.icon}</div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="p-10 sm:p-14 rounded-3xl glass border border-primary/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-blue-500/5 pointer-events-none"></div>
            <img src="/logo.png" alt="PharmaTrack" className="h-16 w-auto mx-auto mb-6 animate-float" />
            <h2 className="text-3xl font-bold mb-4">Pronto a iniziare?</h2>
            <p className="text-muted-foreground mb-8 text-lg">Crea il tuo account gratuito e configura la tua farmacia</p>
            <Button size="lg" className="btn-primary px-14 h-12 text-base font-semibold shadow-lg shadow-primary/25 hover-lift" asChild>
              <Link to="/register">Registrati Gratis <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
            <p className="text-xs text-muted-foreground mt-4">Nessuna carta di credito richiesta</p>
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src="/logo.png" alt="PharmaTrack" className="h-8 w-auto opacity-60" />
          <p className="text-muted-foreground text-sm">© 2026 PharmaTrack. Tutti i diritti riservati.</p>
        </div>
      </footer>
    </div>
  );
}
