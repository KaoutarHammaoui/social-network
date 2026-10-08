import LoginForm from '@/components/LoginForm';
import Link from 'next/link';

export default function LoginPage() {
    return (
        <>
            <section className="auth-card auth-card-compact">
                <h2 className="auth-title">Login</h2>
                <LoginForm/>
            </section>
            <p className='auth-message'>Not a member yet? <Link className='auth-link' href={`/register`} >Register</Link></p>
        </>
    )
}
