import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Converter from './Converter.jsx';
import Rates from './Rates.jsx';
import './App.css';

const App = () => {
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [favorites, setFavorites] = useState([]);

  // Загрузка сохраненных настроек из localStorage
  useEffect(() => {
    const savedBase = localStorage.getItem('baseCurrency');
    const savedFavorites = localStorage.getItem('favoriteCurrencies');
    
    if (savedBase) setBaseCurrency(savedBase);
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    
    // Определение базовой валюты по геолокации
    fetch('https://ipapi.co/currency/')
      .then(res => res.text())
      .then(currency => {
        if (currency && currency.length === 3) {
          setBaseCurrency(currency);
          localStorage.setItem('baseCurrency', currency);
        }
      })
      .catch(() => console.log('Не удалось определить валюту по IP, оставляем USD'));
  }, []);

  const handleBaseCurrencyChange = (newBase) => {
    setBaseCurrency(newBase);
    localStorage.setItem('baseCurrency', newBase);
  };

  const toggleFavorite = (currency) => {
    let newFavorites;
    if (favorites.includes(currency)) {
      newFavorites = favorites.filter(c => c !== currency);
    } else {
      newFavorites = [...favorites, currency];
    }
    setFavorites(newFavorites);
    localStorage.setItem('favoriteCurrencies', JSON.stringify(newFavorites));
  };

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <Link to="/" className="nav-link">Конвертер</Link>
          <Link to="/rates" className="nav-link">Курсы валют</Link>
        </nav>
        <Routes>
          <Route path="/" element={
            <Converter 
              baseCurrency={baseCurrency}
              onBaseCurrencyChange={handleBaseCurrencyChange}
            />
          } />
          <Route path="/rates" element={
            <Rates 
              baseCurrency={baseCurrency}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
            />
          } />
        </Routes>
      </div>
    </Router>
  );
};

export default App;