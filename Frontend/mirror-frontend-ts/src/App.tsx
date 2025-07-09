import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Journal from './pages/Journal';
import Reflect from './pages/Reflect';
import Vent from './pages/Vent';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/journal" element={<Journal />} />
      <Route path="/reflect" element={<Reflect />} />
      <Route path="/vent" element={<Vent />} />
    </Routes>
  );
}

export default App;
