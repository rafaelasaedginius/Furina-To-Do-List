import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
import styles from './auth.module.css';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, user } = useAuth();
    const router = useRouter();
    useEffect(() => {
        if (user) {
            router.push('/tasks');
        }
    }, [user, router]);
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await login(username, password);
            router.push('/tasks');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setLoading(false);
        }
    };
    if (user) {
        return <div className={styles.loadingText}>Redirecting...</div>;
    }
    return (
        <div className={styles.fullScreenWrapper}>
            <div className={styles.imageSide}>
                <img
                    src="/img/furina-login.jpg"
                    alt="Login illustration"
                    className={styles.imageWrapper}
                />
            </div>
            
            <div className={styles.formSide}>
                <div className={styles.formCard}>
                    <h2 className={styles.title}>LOGIN</h2>
                    {error && (
                        <div className={styles.errorAlert}>
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleSubmit}>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Username</label>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Password</label>
                            <input
                                type="password"
                                className={styles.input}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={loading}
                        >
                            {loading ? 'LOGGING IN...' : 'LOGIN'}
                        </button>
                    </form>
                    <p className={styles.footerText}>
                        Don't have an account?{" "}
                        <a href="/auth/register" className={styles.footerLink}>
                            Register here
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}