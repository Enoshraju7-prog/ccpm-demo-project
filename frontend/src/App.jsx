import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/common/Layout';
import Home from './pages/Home';
import TodosPage from './pages/TodosPage';
import About from './pages/About';
import ErrorBoundary from './components/common/ErrorBoundary';
import ThemeProvider from './components/common/ThemeProvider';
import ToastContainer from './components/common/ToastContainer';
import { ROUTES } from './utils/constants';
import './styles/main.css';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastContainer>
          <Router>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path={ROUTES.TODOS} element={<TodosPage />} />
                <Route path={ROUTES.ABOUT} element={<About />} />
              </Route>
            </Routes>
          </Router>
        </ToastContainer>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App
