import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import AdminPanel from './AdminPanel';
import Login from './Login';
import Layout from './Layout';
import CustomerDashboard from './CustomerDashboard';
import { supabase } from './supabase'; 
import { 
  FleetPage, AirportTransferPage, TeamPage, AboutPage, 
  BlogPage, BlogPostPage, FAQPage, ContactPage, PartnersPage,
  CheckoutPage, BookingDetailsPage
} from './Pages'; 

// ... (HERO_IMAGES and HomePage remain exactly the same) ...

// ADMIN PROTECTED ROUTE
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // Check BOTH storages to prevent the redirect loop
  const isAuthenticated = 
    sessionStorage.getItem('geolitoch_auth') === 'true' || 
    localStorage.getItem('geolitoch_auth') === 'true';
    
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// CUSTOMER PROTECTED ROUTE
function CustomerProtectedRoute({ children }: { children: React.ReactNode }) {
  const isCustomerAuthenticated = 
    sessionStorage.getItem('customer_auth') === 'true' || 
    localStorage.getItem('customer_auth') === 'true';
    
  return isCustomerAuthenticated ? <>{children}</> : <Navigate to="/customer-login" replace />;
}

function App() {
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    async function fetchListings() {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching listings:', error);
      } else {
        setListings((data as Listing[]) || []);
      }
    }
    fetchListings();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage listings={listings} />} />
          <Route path="/fleet" element={<FleetPage listings={listings} />} />
          <Route path="/airport-transfer" element={<AirportTransferPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/about" element={<AboutPage />} />
          
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogPostPage />} />
          
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/fleet-partners" element={<PartnersPage />} />
          
          <Route path="/booking-details" element={<BookingDetailsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>

        {/* ADMIN LOGIN */}
        <Route path="/login" element={<Login />} />
        
        {/* ADMIN DASHBOARD */}
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminPanel listings={listings} />
          </ProtectedRoute>
        } />

        {/* CUSTOMER LOGIN */}
        <Route path="/customer-login" element={<Login />} /> 
        
        {/* CUSTOMER DASHBOARD */}
        <Route path="/dashboard" element={
          <CustomerProtectedRoute>
            <CustomerDashboard />
          </CustomerProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;