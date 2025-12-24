import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ChatPage from './pages/ChatPage';
import MetricsPage from './pages/MetricsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<ChatPage />} />
        <Route path="metrics" element={<MetricsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
