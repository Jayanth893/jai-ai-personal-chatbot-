import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const UserContext = createContext();

const defaultUser = {
  name: 'Jayanth',
  role: 'Founder of JAI AI & Engineering Student',
  skills: 'JavaScript, Web Development, Prompt Engineering',
  projects: 'JAI AI Assistant, Game apps',
  bio: 'Pursuing BTech 2nd year in Godavari Global University. Comes from a below-middle-class family. Father is a farmer, and mother helps the father in farming.'
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('jai_ai_user');
    return savedUser ? JSON.parse(savedUser) : defaultUser;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('jai_ai_logged_in') === 'true';
  });

  // Listen for Supabase Auth Changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("Supabase Auth Event:", event);
      if (session) {
        setIsAuthenticated(true);
        setUser(prev => ({ 
          ...prev, 
          email: session.user.email,
          name: session.user.user_metadata?.full_name || prev.name
        }));
      } else {
        // Only logout if it was a sign out event
        if (event === 'SIGNED_OUT') {
          setIsAuthenticated(false);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('jai_ai_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('jai_ai_logged_in', isAuthenticated);
  }, [isAuthenticated]);

  const login = async (userData) => {
    console.log("Context: Logging in user", userData);
    setUser(prev => ({ ...prev, ...userData }));
    setIsAuthenticated(true);
  };

  const logout = async () => {
    console.log("Context: Logging out user");
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    localStorage.removeItem('jai_ai_logged_in');
    localStorage.removeItem('jai_ai_chats');
  };

  const updateUser = (newData) => {
    setUser(prev => ({ ...prev, ...newData }));
  };

  return (
    <UserContext.Provider value={{ user, updateUser, isAuthenticated, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
