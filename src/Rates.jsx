// Rates.jsx
import React, { useState, useEffect } from 'react';

const Rates = ({ baseCurrency, favorites, onToggleFavorite }) => {
    const [rates, setRates] = useState({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [lastUpdate, setLastUpdate] = useState(null);

    useEffect(() => {
    const fetchRates = async () => {
        setLoading(true);
        try {
        const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
        const data = await response.json();
        setRates(data.rates);
        setLastUpdate(new Date());
        } catch (error) {
        console.error('Ошибка загрузки курсов:', error);
        } finally {
        setLoading(false);
        }
    };
    
    fetchRates();
    
    // Обновление каждые 60 секунд
    const interval = setInterval(fetchRates, 60000);
    return () => clearInterval(interval);
    }, [baseCurrency]);

    const getCurrencyList = () => {
    const currencyList = Object.keys(rates).map(currency => ({
        code: currency,
        rate: rates[currency]
    }));
    
    // Сортировка: избранные вверху, затем по алфавиту
    return currencyList.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.code);
        const bIsFavorite = favorites.includes(b.code);
        
        if (aIsFavorite && !bIsFavorite) return -1;
        if (!aIsFavorite && bIsFavorite) return 1;
        return a.code.localeCompare(b.code);
    });
    };

    const filteredCurrencies = getCurrencyList().filter(currency =>
    currency.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatDate = (date) => {
    if (!date) return '';
    return date.toLocaleString('ru-RU');
    };

    return (
    <div className="rates-container">
        <div className="card">
        <div className="rates-header">
            <h2>Курсы валют</h2>
            <div className="base-info">
            Базовая валюта: <strong>{baseCurrency}</strong>
            {lastUpdate && (
                <span className="update-time">
                Обновлено: {formatDate(lastUpdate)}
                </span>
            )}
            </div>
        </div>

        <div className="search-box">
            <input
            type="text"
            placeholder="Поиск валюты..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            />
        </div>

        {loading ? (
            <div className="loading">Загрузка курсов...</div>
        ) : (
            <div className="rates-table">
            <div className="table-header">
                <div className="col-currency">Валюта</div>
                <div className="col-rate">Курс к {baseCurrency}</div>
                <div className="col-favorite">Избранное</div>
            </div>
            
            {filteredCurrencies.map(({ code, rate }) => (
                <div key={code} className="table-row">
                <div className="col-currency">
                    <span className="currency-code">{code}</span>
                    <span className="currency-name">
                    {getCurrencyName(code)}
                    </span>
                </div>
                <div className="col-rate">
                    {rate.toFixed(4)}
                </div>
                <div className="col-favorite">
                    <button
                    onClick={() => onToggleFavorite(code)}
                    className={`favorite-btn ${favorites.includes(code) ? 'active' : ''}`}
                  >
                    {favorites.includes(code) ? '★' : '☆'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const getCurrencyName = (code) => {
    const names = {
    'USD': 'Доллар США',
    'EUR': 'Евро',
    'GBP': 'Фунт стерлингов',
    'JPY': 'Японская иена',
    'CNY': 'Китайский юань',
    'RUB': 'Российский рубль',
    'CAD': 'Канадский доллар',
    'AUD': 'Австралийский доллар',
    'CHF': 'Швейцарский франк',
    'TRY': 'Турецкая лира',
    'BRL': 'Бразильский реал',
    'INR': 'Индийская рупия'
    };
    return names[code] || '';
};

export default Rates;