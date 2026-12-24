import { Link } from 'react-router';

export default function NotFound() {
    return (
        <section>
            <h1>404 - Страницата не е намерена</h1>

            <p>Страницата, която търсите, не съществува или е преместена.</p>

            <Link to="/">Обратно към началната страница</Link>
        </section>
    );
}