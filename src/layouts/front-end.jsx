import { Link, NavLink, Outlet } from 'react-router';

export default function FrontendLayout() {
    return (
        <>

            <header className="docs-header">
                <div className="docs-container docs-header-inner">

                    <Link to="/" className="docs-logo">
                        <img src="/src/assets/images/hostfox-logo-white.webp" alt="HostFox" />
                    </Link>

                </div>
            </header>

            <div className="docs-container docs-layout">

                <aside className="docs-sidebar">

                    <nav className="docs-nav">

                        <div className="docs-nav-group">

                            <h5>Getting started</h5>

                            <NavLink to="/" end>
                                Обща информация
                            </NavLink>

                            <NavLink to="/vps-setup">
                                Подготвяне на VPS
                            </NavLink>

                            <NavLink to="/phpmyadmin-vps-setup">
                                Подготовка на phpmyadmin на VPS-a
                            </NavLink>

                        </div>

                    </nav>

                </aside>

                <main className="docs-main">

                    <Outlet />

                </main>

            </div>

        </>
    );
}