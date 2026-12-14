import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';

// Import the Context Providers
import { AuthProvider } from './context/AuthContext';
import { PlannerProvider } from './context/PlannerContext';
import { ShoppingProvider } from './context/ShoppingContext';
import { FavoritesProvider } from './context/FavoritesContext';

import './App.css';

const Home = lazy(() => import('./pages/Home/Home'));
const Recipes = lazy(() => import('./pages/Recipes/Recipes'));
const RecipeDetails = lazy(() => import('./pages/RecipeDetails/RecipeDetails'));
const Login = lazy(() => import('./pages/Login/Login'));
const Signup = lazy(() => import('./pages/Signup/Signup'));
const Profile = lazy(() => import('./pages/Profile/Profile'));
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Planner = lazy(() => import('./pages/Planner/Planner'));
const Shopping = lazy(() => import('./pages/Shopping/Shopping'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <ShoppingProvider>
            <PlannerProvider>
              <Navbar />
              <main id="main-content">
                <Suspense fallback={<div style={{ padding: '48px 20px', textAlign: 'center' }}>Loading page...</div>}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/recipes" element={<Recipes />} />
                    <Route path="/recipe/:id" element={<RecipeDetails />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/planner" element={<Planner />} />
                    <Route path="/shopping" element={<Shopping />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </main>
              <Footer />
            </PlannerProvider>
          </ShoppingProvider>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
