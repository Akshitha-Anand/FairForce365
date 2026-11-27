import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Users, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

interface LoginForm { email: string; password: string; rememberMe: boolean; }

export default function LoginPage() {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<'hr' | 'employee' | null>(null);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<LoginForm>({
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    const result = await login(data.email, data.password);
    setIsLoading(false);
    if (result.success) {
      toast.success('Welcome back!');
      const stored = localStorage.getItem('ff365_user');
      if (stored) {
        const u = JSON.parse(stored);
        navigate(u.role === 'hr' ? '/hr/dashboard' : '/employee/dashboard');
      }
    } else {
      toast.error(result.error || 'Login failed');
    }
  };

  const handleDemoLogin = async (role: 'hr' | 'employee') => {
    setDemoLoading(role);
    await new Promise(r => setTimeout(r, 400));
    await loginAsDemo(role);
    toast.success(`Signed in as Demo ${role === 'hr' ? 'HR Admin' : 'Employee'}`);
    navigate(role === 'hr' ? '/hr/dashboard' : '/employee/dashboard');
    setDemoLoading(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-950 to-slate-900 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px'}} />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="h-12 w-12 rounded-xl bg-primary-600 flex items-center justify-center shadow-elevated">
              <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1" />
                <circle cx="12" cy="12" r="3" strokeWidth="2" />
              </svg>
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-white">FairForce<span className="text-primary-400">365</span></h1>
              <p className="text-xs text-slate-400 leading-none">Fair shifts. Balanced teams. Better workdays.</p>
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-modal p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-1">Sign in to your account</h2>
          <p className="text-sm text-slate-500 mb-6">Enter your credentials to continue.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="email"
              label="Email / Employee ID"
              type="email"
              placeholder="name@fairforce365.com"
              error={errors.email?.message}
              {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
            />
            <div>
              <Input
                id="password"
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="Enter your password"
                error={errors.password?.message}
                {...register('password', { required: 'Password is required', minLength: { value: 4, message: 'Min 4 chars' } })}
              />
              <button type="button" onClick={() => setShowPass(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" style={{ position: 'relative', float: 'right', marginTop: '-32px', marginRight: '8px' }}>
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('rememberMe')} className="rounded border-slate-300 text-primary-600" />
                <span className="text-sm text-slate-600">Remember me</span>
              </label>
              <button type="button" className="text-sm text-primary-600 hover:underline">Forgot password?</button>
            </div>

            <Button type="submit" variant="primary" className="w-full" size="lg" loading={isLoading}>
              Sign In
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-slate-400">Quick Demo Access</span></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleDemoLogin('hr')}
              disabled={!!demoLoading}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all group disabled:opacity-50"
            >
              {demoLoading === 'hr' ? (
                <div className="h-8 w-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
              ) : (
                <div className="h-10 w-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 group-hover:bg-primary-200 transition-colors">
                  <Shield className="h-5 w-5" />
                </div>
              )}
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-800">HR Admin</p>
                <p className="text-[10px] text-slate-400">Full system access</p>
              </div>
            </button>

            <button
              onClick={() => handleDemoLogin('employee')}
              disabled={!!demoLoading}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-green-300 hover:bg-green-50 transition-all group disabled:opacity-50"
            >
              {demoLoading === 'employee' ? (
                <div className="h-8 w-8 border-2 border-green-200 border-t-green-600 rounded-full animate-spin" />
              ) : (
                <div className="h-10 w-10 rounded-xl bg-green-100 flex items-center justify-center text-green-600 group-hover:bg-green-200 transition-colors">
                  <Users className="h-5 w-5" />
                </div>
              )}
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-800">Employee</p>
                <p className="text-[10px] text-slate-400">Alex Fernandez</p>
              </div>
            </button>
          </div>

          <p className="text-center text-xs text-slate-400 mt-5">
            HR: <code className="bg-slate-100 px-1 rounded">geeta.rao@fairforce365.com</code> / <code className="bg-slate-100 px-1 rounded">admin123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
