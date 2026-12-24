import { Routes, Route } from 'react-router';

import FrontendLayout from '../layouts/front-end';

import Home from '../views/Home';
import About from '../views/About';
import NotFound from '../views/NotFound';

export default function Web() {
    return (
        <Routes>
            <Route element={<FrontendLayout />}>

                <Route path="/" element={<Home />} />

                <Route path="/about" element={<About />} />


                <Route path="*" element={<NotFound />} />

            </Route>
        </Routes>
    );
}