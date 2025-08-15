import React, { useEffect, useState } from 'react';
import { Scene3D } from './Scene3D';
import { LanguageSwitcher } from './LanguageSwitcher';
import ModelDebugger from './ModelDebugger';
import { localizationService } from '../services/LocalizationService';
import './Scene3D.css';
import '../App.css';

const App: React.FC = () => {
  const [showModelTest, setShowModelTest] = useState(false);

  useEffect(() => {
    // Preload translations on app start
    localizationService.preloadTranslations().catch(console.error);
  }, []);

  if (showModelTest) {
    return <ModelDebugger />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">3D Virtual Museum</h1>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button 
              onClick={() => setShowModelTest(true)}
              style={{ 
                padding: '8px 16px', 
                backgroundColor: '#ff6b35', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              🔧 Test 3D Model
            </button>
            <LanguageSwitcher />
          </div>
        </div>
      </header>
      <main className="app-main">
        <Scene3D />
      </main>
    </div>
  );
};

export default App;