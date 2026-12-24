import { BrowserRouter } from 'react-router';

import Web from './routes/web';

export default function App() {
    return (
        <BrowserRouter>
            <Web />
        </BrowserRouter>
    );
}