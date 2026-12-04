import './App.css';
import { Route, Routes } from 'react-router';
import Order from './Order';
import Success from './Success';
import Cancel from './Cancel';

function App() {
  return (
    <Routes>
      <Route path='/' element={<Order />} />
      <Route path='/success' element={<Success />} />
      <Route path='/cancel' element={<Cancel />} />
    </Routes>
  );
}

export default App;
