// Сервіс НБУ(ПриватБанка) (отримання та кешування курсу)

let cachedRates = null; // {}
let lastFetchTime = 0;

const CACHE_DURATION = 4 * 60 * 60 * 1000; // // Кешуємо курс на 4 години (у мілісекундах)

// Валюти, курси яких отримуємо з НБУ
const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'PLN'];

export const getExchangeRates = async () => {
  const now = Date.now();

  // Використовуємо кеш курсів, якщо курси є в кеші та ще не застаріли
  if (cachedRates && now - lastFetchTime < CACHE_DURATION) {
    console.log('Використовуємо кеш курсів:', cachedRates);
    return cachedRates;
  }

  try {
        const response = await fetch(
      'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json',
     );

        if (!response.ok) {
      throw new Error(`NBU API error: ${response.status}`);
        }

     const data = await response.json();

     if (!Array.isArray(data)) {
      throw new Error('Invalid NBU API response');
        }

     // [{"r030": 978, "txt": "Євро", "rate": 48.8557, "cc": "EUR", "exchangedate": "09.12.2026", "special": null }]

     // Формуємо об'єкт із курсами потрібних валют
     const rates = {};

     for (const currency of SUPPORTED_CURRENCIES) {
      const currencyData = data.find((item) => item.cc === currency);
      const rate = Number(currencyData?.rate);

      if (!Number.isFinite(rate) || rate <= 0) {
        throw new Error(`NBU rate for ${currency} is unavailable`);
      }

      rates[currency] = rate; //rates['USD'] = 45.0266; rates['EUR'] = 48.8557;
     }

        // Для гривні курс завжди = 1
     rates.UAH = 1;

        // Оновлюємо кеш лише після успішного отримання всіх курсів
     cachedRates = rates;
     lastFetchTime = Date.now();

     console.log('NBU exchange rates:', cachedRates);
     // { USD: 45.0266, EUR: 48.8557, PLN: 11.0029, UAH: 1 }

     return cachedRates;
  } catch (error) {
    console.error('Помилка отримання курсів НБУ:', error.message);

    // Якщо раніше вже отримували курси — використовуємо кеш, навіть якщо він застарів
    if (cachedRates) {
      console.warn('Використовуємо збережені курси з кешу');
      return cachedRates;
    }
    throw error;
  }
};
