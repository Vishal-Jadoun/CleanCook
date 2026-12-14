import { useState, useEffect } from 'react';
import { AuthContext } from './authContextInstance';

const AUTH_STORAGE_KEY = 'cleancook_user';
const PROFILE_STORAGE_KEY = 'cleancook-profile';

const defaultProfileBase = {
  name: 'Aditya Bansal',
  email: 'aditya@example.com',
  memberSince: 'August 2026',
  age: '21',
  height: '175',
  weight: '68',
  activityLevel: 'Moderate (3-4 days/week)',
  dailyCalories: '2000',
  waterGoal: '8',
  weightGoal: '65',
};

function loadStoredUser() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (parsed && typeof parsed === 'object' && parsed.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function formatNameFromEmail(email) {
  const prefix = email.split('@')[0] || 'User';
  const clean = prefix.replace(/[._-]+/g, ' ').trim();
  if (!clean) return 'User';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function readStoredProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

// Keep cleancook-profile compatible with existing Profile and Dashboard widgets
function syncProfileStorage(name, email) {
  try {
    const existing = readStoredProfile();
    const updatedProfile = {
      ...defaultProfileBase,
      ...(existing || {}),
      name: name || existing?.name || defaultProfileBase.name,
      email: email || existing?.email || defaultProfileBase.email,
    };
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updatedProfile));
  } catch {
    // Ignore storage quota errors so auth flow still works
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === AUTH_STORAGE_KEY) {
        setUser(loadStoredUser());
      }
    }

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  function login({ email, name }) {
    const cleanEmail = String(email || '').trim();
    const existingProfile = readStoredProfile();

    let resolvedName = String(name || '').trim();
    if (!resolvedName) {
      if (
        existingProfile?.email &&
        existingProfile.email.toLowerCase() === cleanEmail.toLowerCase() &&
        existingProfile.name
      ) {
        resolvedName = existingProfile.name;
      } else {
        resolvedName = formatNameFromEmail(cleanEmail);
      }
    }

    const userData = {
      name: resolvedName,
      email: cleanEmail,
      loggedInAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
    } catch {
      // Keep session in React state if localStorage is unavailable
    }

    syncProfileStorage(resolvedName, cleanEmail);
    setUser(userData);
    return userData;
  }

  function signup({ name, email }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim();

    const userData = {
      name: cleanName,
      email: cleanEmail,
      loggedInAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
    } catch {
      // Keep session in React state if localStorage is unavailable
    }

    syncProfileStorage(cleanName, cleanEmail);
    setUser(userData);
    return userData;
  }

  function logout() {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
