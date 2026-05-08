import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { getApiError } from '../lib/api';

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
type FormData = z.infer<typeof schema>;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { email: 'demo@mtfit.local', password: 'Demo123!' } });

  async function onSubmit(data: FormData) {
    try {
      await login(data.email, data.password);
      toast.success('Logged in');
      navigate('/app');
    } catch (error) {
      toast.error(getApiError(error));
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#030303] px-4 text-white mt-grid">
      <Card className="w-full max-w-md">
        <h1 className="text-3xl font-black">Login</h1>
        <p className="mt-2 text-sm text-zinc-400">Use your account or the seeded demo account.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div><Label>Email</Label><Input {...register('email')} /></div>
          <div><Label>Password</Label><Input type="password" {...register('password')} /></div>
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Login'}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-zinc-400">No account? <Link className="text-white underline" to="/register">Register</Link></p>
      </Card>
    </div>
  );
}
