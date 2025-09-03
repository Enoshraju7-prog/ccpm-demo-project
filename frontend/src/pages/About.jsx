const About = () => {
  return (
    <div style={{ 
      maxWidth: '800px', 
      margin: '0 auto', 
      padding: '2rem',
      lineHeight: '1.7'
    }}>
      <h1 style={{ marginBottom: '2rem' }}>About Todo App</h1>
      
      <div style={{ 
        backgroundColor: 'var(--bg-primary)', 
        padding: '2rem', 
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border-color)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>Our Mission</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          We believe that productivity shouldn't be complicated. Todo App is designed 
          to help you organize your tasks efficiently without overwhelming you with 
          unnecessary features.
        </p>
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Features</h2>
      
      <ul style={{ 
        listStyle: 'none', 
        padding: 0, 
        display: 'grid', 
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        {[
          { icon: '✅', title: 'Create Tasks', desc: 'Quickly add new todo items with a simple interface' },
          { icon: '✏️', title: 'Edit Tasks', desc: 'Click on any task to edit it inline' },
          { icon: '🗑️', title: 'Delete Tasks', desc: 'Remove completed or unnecessary tasks' },
          { icon: '📋', title: 'Track Progress', desc: 'Mark tasks as complete to track your progress' },
          { icon: '💾', title: 'Auto Save', desc: 'All changes are automatically saved to the cloud' },
          { icon: '📱', title: 'Responsive', desc: 'Works perfectly on desktop, tablet, and mobile devices' }
        ].map(feature => (
          <li key={feature.title} style={{
            display: 'flex',
            gap: '1rem',
            padding: '1rem',
            backgroundColor: 'var(--bg-primary)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border-color)'
          }}>
            <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{feature.icon}</span>
            <div>
              <h3 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>
                {feature.title}
              </h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {feature.desc}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <h2 style={{ marginBottom: '1rem' }}>Technology Stack</h2>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{ 
          textAlign: 'center', 
          padding: '1.5rem',
          backgroundColor: 'var(--bg-primary)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border-color)'
        }}>
          <h3 style={{ color: 'var(--primary-color)' }}>Frontend</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            React 18 + Vite<br/>
            Modern Hooks & Context<br/>
            CSS Variables
          </p>
        </div>
        
        <div style={{ 
          textAlign: 'center', 
          padding: '1.5rem',
          backgroundColor: 'var(--bg-primary)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border-color)'
        }}>
          <h3 style={{ color: 'var(--primary-color)' }}>Backend</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Node.js + Express<br/>
            RESTful API<br/>
            JSON Data Storage
          </p>
        </div>
        
        <div style={{ 
          textAlign: 'center', 
          padding: '1.5rem',
          backgroundColor: 'var(--bg-primary)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border-color)'
        }}>
          <h3 style={{ color: 'var(--primary-color)' }}>Development</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Hot Module Reload<br/>
            ESLint + Prettier<br/>
            Modern ES6+ Features
          </p>
        </div>
      </div>

      <p style={{ 
        textAlign: 'center', 
        color: 'var(--text-muted)', 
        fontSize: '0.9rem',
        fontStyle: 'italic'
      }}>
        Built with ❤️ for productivity enthusiasts
      </p>
    </div>
  );
};

export default About;