import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const Home = () => {
  return (
    <div style={{ 
      textAlign: 'center', 
      padding: '4rem 2rem',
      maxWidth: '600px',
      margin: '0 auto'
    }}>
      <h1 style={{ 
        fontSize: '3rem', 
        marginBottom: '1rem',
        background: 'linear-gradient(135deg, var(--primary-color), #7c3aed)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text'
      }}>
        Welcome to Todo App
      </h1>
      
      <p style={{ 
        fontSize: '1.25rem', 
        color: 'var(--text-secondary)', 
        marginBottom: '3rem',
        lineHeight: '1.6'
      }}>
        A simple and elegant way to manage your daily tasks. 
        Stay organized, stay productive.
      </p>

      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <Link to={ROUTES.TODOS}>
          <button className="primary" style={{ 
            padding: '0.75rem 2rem',
            fontSize: '1.1rem'
          }}>
            View My Todos
          </button>
        </Link>
        
        <Link to={ROUTES.ABOUT}>
          <button style={{ 
            padding: '0.75rem 2rem',
            fontSize: '1.1rem'
          }}>
            Learn More
          </button>
        </Link>
      </div>

      <div style={{
        marginTop: '4rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '2rem',
        textAlign: 'left'
      }}>
        <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>✨ Simple & Clean</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Intuitive interface that helps you focus on what matters most.
          </p>
        </div>
        
        <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>🚀 Fast & Responsive</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Built with modern web technologies for optimal performance.
          </p>
        </div>
        
        <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
          <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>📱 Works Everywhere</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Fully responsive design that works on desktop, tablet, and mobile.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;