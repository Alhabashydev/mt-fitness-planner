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

const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) });
type FormData = z.infer<typeof schema>;

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    try {
      await registerUser(data.name, data.email, data.password);
      toast.success('Account created');
      navigate('/app');
    } catch (error) {
      toast.error(getApiError(error));
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#030303] px-4 text-white mt-grid">
      <Card className="w-full max-w-md">
        <h1 className="text-3xl font-black">Create account</h1>
        <p className="mt-2 text-sm text-zinc-400">Your plans, weight, PRs, and history stay private by default.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div><Label>Name</Label><Input {...register('name')} />{errors.name && <p className="mt-1 text-xs text-red-300">Name is required.</p>}</div>
          <div><Label>Email</Label><Input {...register('email')} />{errors.email && <p className="mt-1 text-xs text-red-300">Valid email required.</p>}</div>
          <div><Label>Password</Label><Input type="password" {...register('password')} />{errors.password && <p className="mt-1 text-xs text-red-300">Minimum 8 characters.</p>}</div>
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Register'}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-zinc-400">Already have an account? <Link className="text-white underline" to="/login">Login</Link></p>
      </Card>
    </div>
  );
}
