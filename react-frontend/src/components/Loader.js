// src/components/Loader.js
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/loader.css';

const Loader = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/home'); // redirect after loading
    }, 3000); // match your old animation time

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="loader">
      {/* your loader animation */}
      <h2>Loading Gomoku...</h2>
    </div>
  );
};

export default Loader;
