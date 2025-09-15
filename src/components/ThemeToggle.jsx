import React from 'react';
import { useTheme } from './ThemeProviderCustom';

export default function ThemeToggle() {
  const { themeName, setThemeName, theme } = useTheme();
  const isLight = themeName === 'light';
  return (
    <div
      style={{
        position: 'fixed',
        right: 24,
        bottom: 24,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <label style={{
        display: 'inline-flex',
        alignItems: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        gap: 8,
      }}>
        <span style={{
          fontFamily:'Fira Mono, monospace',
          fontWeight:'bold',
          fontSize:15,
          color: isLight ? theme.accent : theme.box,
          transition: 'color 0.2s',
          marginLeft: 2,
          minWidth: 36,
          textAlign: 'right',
        }}>Light</span>
        <input
          type="checkbox"
          checked={isLight}
          onChange={() => setThemeName(isLight ? 'dark' : 'light')}
          style={{ display: 'none' }}
          aria-label="Alternar tema"
        />
        <span
          style={{
            width: 54,
            height: 28,
            borderRadius: 16,
            background: isLight ? '#7c3aed' : '#222',
            border: `2px solid ${theme.accent}`,
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            transition: 'background 0.2s',
            boxShadow: theme.boxShadow,
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: isLight ? 26 : 4,
              top: 3,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: isLight ? '#fff' : '#3C0061',
              boxShadow: '0 2px 8px #0002',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isLight ? '#b800ff' : '#fff',
              fontSize: 18,
              transition: 'left 0.22s cubic-bezier(.4,2,.6,1), background 0.2s',
            }}
          >
            {isLight ? '☀️' : '🌙'}
          </span>
        </span>
        <span style={{
          fontFamily:'Fira Mono, monospace',
          fontWeight:'bold',
          fontSize:15,
          color: !isLight ? theme.accent : theme.box,
          transition: 'color 0.2s',
          marginRight: 2,
          minWidth: 36,
          textAlign: 'left',
        }}>Dark</span>
      </label>
    </div>
  );
}
