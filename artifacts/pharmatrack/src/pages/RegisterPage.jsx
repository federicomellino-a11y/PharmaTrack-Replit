import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Eye, EyeOff, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import AddressAutocomplete from '../components/AddressAutocomplete';

function FormField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  error,
  required,
  showToggle,
  show,
  onToggle,
  onChange,
  autoComplete,
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive ml-1">*</span>}</Label>
      <div className="relative">
        <Input
          id={id}
          type={showToggle ? (show ? 'text' : 'password') : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`h-12 text-base ${error ? 'border-destructive' : ''}`}
          autoCapitalize={type === 'email' ? 'none' : undefined}
          autoCorrect="off"
          autoComplete={autoComplete}
        />
        {showToggle && (
          <button type="button" onClick={onToggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
    </div>
  );
}

export default function RegisterPage() {
  const { user, register, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', pharmacyName: '', pharmacyAddress: '', pharmacyPhone: '', pharmacyLat: null, pharmacyLng: null, email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => { if (user) navigate('/dashboard'); }, [user, navigate]);

  const setField = (field) => (e) => {
    setForm((p) => ({ ...p, [field]: e.target.value }));
    setErrors((p) => ({ ...p, [field]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name) errs.name = 'Nome obbligatorio';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Email non valida';
    if (!form.password || form.password.length < 6) errs.password = 'Password minimo 6 caratteri';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Le password non coincidono';
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      await register(form.email, form.password, form.name, form.pharmacyName, form.pharmacyAddress, form.pharmacyPhone, form.pharmacyLat, form.pharmacyLng);
      navigate('/dashboard');
      return;
    } catch (err) {
      try {
        await login(form.email, form.password);
        navigate('/dashboard');
        return;
      } catch {}

      const msg = err.response?.data?.detail;
      if (msg === 'Email già registrata') {
        setErrors({ email: 'Questa email è già registrata' });
      } else {
        toast.error(msg || 'Errore di connessione. Riprova tra qualche secondo.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="p-4">
        <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground w-fit">
          <ArrowLeft className="w-4 h-4" /><span className="text-sm">Torna alla home</span>
        </Link>
      </header>
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center pb-4">
            <img src="/logo.png" alt="PharmaTrack" className="h-14 w-auto mx-auto mb-4" />
            <CardTitle className="text-2xl">Crea il tuo account</CardTitle>
            <CardDescription>Registrazione gratuita in pochi secondi</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField id="name" label="Nome e cognome" placeholder="Mario Rossi" value={form.name} error={errors.name} onChange={setField('name')} required autoComplete="name" />
              <FormField id="pharmacyName" label="Nome farmacia" placeholder="Farmacia Centrale" value={form.pharmacyName} error={errors.pharmacyName} onChange={setField('pharmacyName')} autoComplete="organization" />

              <AddressAutocomplete
                id="pharmacyAddress"
                label="Indirizzo farmacia"
                placeholder="Via Rossi 119, Volla (NA)"
                value={form.pharmacyAddress}
                onChange={(val) => setForm((p) => ({ ...p, pharmacyAddress: val, pharmacyLat: null, pharmacyLng: null }))}
                onAddressSelect={(selection) => setForm((p) => ({ ...p, pharmacyAddress: selection.address, pharmacyLat: selection.lat, pharmacyLng: selection.lng }))}
              />

              {form.pharmacyLat && form.pharmacyLng && <p className="text-xs text-emerald-600">Indirizzo farmacia verificato sulla mappa</p>}

              <div className="space-y-1">
                <Label htmlFor="pharmacyPhone">Telefono farmacia</Label>
                <Input id="pharmacyPhone" placeholder="+39 081 1234567" value={form.pharmacyPhone} onChange={setField('pharmacyPhone')} className="h-12 text-base" autoComplete="tel" />
              </div>

              <FormField id="email" label="Email" type="email" placeholder="mario@farmacia.it" value={form.email} error={errors.email} onChange={setField('email')} required autoComplete="email" />
              <FormField id="password" label="Password" placeholder="Minimo 6 caratteri" value={form.password} error={errors.password} onChange={setField('password')} required showToggle show={showPassword} onToggle={() => setShowPassword((v) => !v)} autoComplete="new-password" />
              <FormField id="confirmPassword" label="Conferma password" placeholder="Ripeti la password" value={form.confirmPassword} error={errors.confirmPassword} onChange={setField('confirmPassword')} required showToggle show={showConfirm} onToggle={() => setShowConfirm((v) => !v)} autoComplete="new-password" />

              <Button type="submit" className="w-full btn-primary h-12 text-base font-semibold" disabled={submitting}>
                {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creazione in corso...</> : 'Crea account gratuito'}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Hai già un account?{' '}
                <Link to="/login" className="text-primary hover:underline font-semibold">Accedi</Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
