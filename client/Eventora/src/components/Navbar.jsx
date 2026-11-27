import { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaTicketAlt } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navClass = ({ isActive }) =>
        `rounded-full px-4 py-2 text-sm font-semibold transition ${
            isActive
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
        }`;

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
            <nav className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <Link to="/" className="group flex items-center gap-3 self-center sm:self-auto">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 transition group-hover:-rotate-6">
                        <FaTicketAlt />
                    </span>
                    <span className="text-xl font-black tracking-tight text-slate-950">
                        EVENT<span className="text-indigo-600">ORA</span>
                    </span>
                </Link>

                <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
                    <NavLink to="/" end className={navClass}>Explore</NavLink>
                    {user ? (
                        <>
                            <NavLink to={user.role === 'admin' ? '/admin' : '/dashboard'} className={navClass}>
                                {user.role === 'admin' ? 'Admin panel' : 'My bookings'}
                            </NavLink>
                            <button
                                onClick={handleLogout}
                                className="ml-1 rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                                Sign out
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className={navClass}>Sign in</NavLink>
                            <Link
                                to="/register"
                                className="ml-1 rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
                            >
                                Create account
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
