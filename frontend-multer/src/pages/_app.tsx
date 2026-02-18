import type { AppProps } from "next/app";
import { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { useRouter } from "next/router";

const FURINA_COLORS = {
    BLUE_DARK: '#1A2551',
    WHITE_LIGHT: '#F4F8FD',
    BLUE_LIGHT: '#97D9FF',
};

function Navigation() {
    const { user, logout } = useAuth();
    const [loginHovered, setLoginHovered] = useState(false);
    const [registerHovered, setRegisterHovered] = useState(false);
    const router = useRouter();
    const handleLogout = () => {
        logout();
        router.push('/auth/login');
    }

    return (
        <nav 
            className="navbar navbar-expand-lg" 
            style={{ 
                marginBottom: 0, 
                backgroundColor: FURINA_COLORS.BLUE_DARK,
                fontFamily: 'Playfair Display, serif',
                position: 'relative',
                zIndex: 1000
            }}
        >
            <div className="container">
                <a 
                    className="navbar-brand" 
                    href={user ? "/tasks" : "/"} 
                    style={{ color: FURINA_COLORS.WHITE_LIGHT }}
                >
                    Furina To Do
                </a>
                
                <div className="navbar-nav me-auto">
                    {user && (
                        <>
                            <a 
                                className="nav-link" 
                                href="/tasks"
                                style={{ color: FURINA_COLORS.WHITE_LIGHT }}
                            >
                                Tasks
                            </a>
                            <a 
                                className="nav-link" 
                                href="/tasks/feeds"
                                style={{ color: FURINA_COLORS.WHITE_LIGHT }}
                            >
                                Feeds
                            </a>
                            <a 
                                className="nav-link" 
                                href="/tasks/completed"
                                style={{ color: FURINA_COLORS.WHITE_LIGHT }}
                            >
                                Completed
                            </a>
                        </>
                    )}
                </div>

                <div className="navbar-nav">
                    {user ? (
                        <>
                            <span 
                                className="navbar-text me-3"
                                style={{ color: FURINA_COLORS.WHITE_LIGHT }}
                            >
                                <a href="/profile" style={{ color: FURINA_COLORS.WHITE_LIGHT, textDecoration: 'underline' }}>
                                    Welcome, {user.username}!
                                </a>
                            </span>
                            <button
                                className="btn btn-outline-light btn-sm"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <a 
                                className="nav-link" 
                                href="/auth/login"
                                onMouseEnter={() => setLoginHovered(true)}
                                onMouseLeave={() => setLoginHovered(false)}
                                style={{ 
                                    color: loginHovered ? FURINA_COLORS.BLUE_DARK : FURINA_COLORS.WHITE_LIGHT,
                                    backgroundColor: loginHovered ? FURINA_COLORS.BLUE_LIGHT : 'transparent',
                                    border: `2px solid ${FURINA_COLORS.BLUE_LIGHT}`,
                                    borderRadius: '20px',
                                    padding: '6px 20px',
                                    transition: 'all 0.3s ease',
                                    fontWeight: 600,
                                    marginRight: '10px',
                                }}
                            >
                                Login
                            </a>
                            <a 
                                className="nav-link" 
                                href="/auth/register"
                                onMouseEnter={() => setRegisterHovered(true)}
                                onMouseLeave={() => setRegisterHovered(false)}
                                style={{ 
                                    color: registerHovered ? FURINA_COLORS.BLUE_DARK : FURINA_COLORS.WHITE_LIGHT,
                                    backgroundColor: registerHovered ? FURINA_COLORS.BLUE_LIGHT : 'transparent',
                                    border: `2px solid ${FURINA_COLORS.BLUE_LIGHT}`,
                                    borderRadius: '20px',
                                    padding: '6px 20px',
                                    transition: 'all 0.3s ease',
                                    fontWeight: 600,
                                }}
                            >
                                Register
                            </a>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}

function AppContent({ Component, pageProps }: AppProps) {
    return (
        <>
            <Navigation />
            <Component {...pageProps} />
        </>
    );
}

export default function App(props: AppProps) {
    return (
        <AuthProvider>
            <AppContent {...props} />
        </AuthProvider>
    );
}