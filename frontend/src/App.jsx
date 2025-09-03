import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/common/Layout';
import Home from './pages/Home';
import TodosPage from './pages/TodosPage';
import About from './pages/About';
import ErrorBoundary from './components/common/ErrorBoundary';
import { ROUTES } from './utils/constants';
import './styles/main.css';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path={ROUTES.TODOS} element={<TodosPage />} />
            <Route path={ROUTES.ABOUT} element={<About />} />
          </Route>
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App
