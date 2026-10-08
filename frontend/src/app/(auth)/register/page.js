import RegistartionForm from '@/components/RegistartionForm';
import Link from 'next/link';

export default function RegisterPage() {
    return (
        <>
            <section className="auth-card">
                <h2 className="auth-title">Create an account</h2>

                <RegistartionForm />
            
            </section>
            <p className='auth-message'>Already have an account? <Link className='auth-link' href={`/login`} >Login</Link></p>
        </>
    )
}
