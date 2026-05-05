// Converter.jsx
import React, { useState, useEffect } from 'react';

const Converter = ({ baseCurrency, onBaseCurrencyChange }) => {
    const [amount, setAmount] = useState(1);
    const [fromCurrency, setFromCurrency] = useState(baseCurrency);
    const [toCurrency, setToCurrency] = useState('EUR');
    const [result, setResult] = useState(null);
    const [rates, setRates] = useState({});
    const [loading, setLoading] = useState(false);
    const [currencies, setCurrencies] = useState([]);

    const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'RUB'];

  // Загрузка курсов валют
    useEffect(() => {
    const fetchRates = async () => {
        setLoading(true);
        try {
        const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
        const data = await response.json();
        setRates(data.rates);
        
        // Получение списка валют
        const currencyList = Object.keys(data.rates).sort();
        setCurrencies(currencyList);
        } catch (error) {
        console.error('Ошибка загрузки курсов:', error);
        } finally {
        setLoading(false);
        }
    };
    
    fetchRates();
    }, [fromCurrency]);

  // Конвертация при изменении параметров
    useEffect(() => {
    if (rates[toCurrency]) {
      const converted = amount * rates[toCurrency];
        setResult(converted.toFixed(2));
    }
    }, [amount, fromCurrency, toCurrency, rates]);

    const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setResult(null);
    };

    return (
    <div className="converter-container">
        <div className="card">
        <h1>Конвертер валют</h1>
        
        <div className="base-currency-setting">
            <label>Базовая валюта: </label>
            <select 
            value={baseCurrency} 
            onChange={(e) => onBaseCurrencyChange(e.target.value)}
            className="currency-select"
            >
            {currencies.map(currency => (
                <option key={currency} value={currency}>{currency}</option>
            ))}
            </select>
            <span className="hint">(используется для определения курсов)</span>
        </div>

        <div className="converter-form">
            <div className="input-group">
            <label>Сумма</label>
            <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min="0"
                step="any"
                className="amount-input"
            />
            </div>

            <div className="currency-group">
            <div className="currency-box">
                <label>Из</label>
                <select 
                value={fromCurrency} 
                onChange={(e) => setFromCurrency(e.target.value)}
                className="currency-select"
                >
                {popularCurrencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                ))}
                <option disabled>──────────</option>
                {currencies.filter(c => !popularCurrencies.includes(c)).map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                ))}
                </select>
            </div>

            <button onClick={handleSwap} className="swap-button">
                ⇄
            </button>

            <div className="currency-box">
                <label>В</label>
                <select 
                value={toCurrency} 
                onChange={(e) => setToCurrency(e.target.value)}
                className="currency-select"
                >
                {popularCurrencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                ))}
                <option disabled>──────────</option>
                {currencies.filter(c => !popularCurrencies.includes(c)).map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                ))}
                </select>
            </div>
            </div>

            {loading && <div className="loading">Загрузка курсов...</div>}
                
            {result !== null && !loading && (
            <div className="result">
                <div className="result-label">Результат:</div>
                <div className="result-value">
                {amount} {fromCurrency} = {result} {toCurrency}
                </div>
                <div className="rate-info">
                Курс: 1 {fromCurrency} = {rates[toCurrency]?.toFixed(4)} {toCurrency}
                </div>
            </div>
            )}
        </div>
        </div>
    </div>
    );
};

export default Converter;