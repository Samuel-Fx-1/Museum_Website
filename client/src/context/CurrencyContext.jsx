import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getRates } from '../lib/api';
import { formatCompact } from '../lib/format';
import { useLanguage } from './LanguageContext';

const STORAGE_KEY = 'museum.currency';
const SUPPORTED = ['USD', 'FRW'];

const CurrencyContext = createContext(null);

function readStoredCurrency() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return SUPPORTED.includes(stored) ? stored : 'USD';
  } catch {
    return 'USD';
  }
}

export function CurrencyProvider({ children }) {
  const { language, t } = useLanguage();
  const [currency, setCurrencyState] = useState(readStoredCurrency);
  const [rates, setRates] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, currency);
    } catch {
      // Private mode or full storage: the toggle still works for this visit.
    }
  }, [currency]);

  // The rate comes from the server (/api/config/rates). It is never hardcoded here.
  useEffect(() => {
    const controller = new AbortController();
    getRates({ signal: controller.signal })
      .then((data) => {
        if (data && Number.isFinite(data.usdToRwf) && data.usdToRwf > 0) {
          setRates(data);
        }
      })
      .catch(() => {
        // Without a rate, FRW formatting falls back to USD until the server is reachable.
      });
    return () => controller.abort();
  }, []);

  const setCurrency = useCallback((next) => {
    if (SUPPORTED.includes(next)) setCurrencyState(next);
  }, []);

  const usdToRwf = rates && rates.usdToRwf > 0 ? rates.usdToRwf : null;

  /**
   * Format a valuation for display.
   * A null amount means there is no market price: show the localized
   * "Not for sale" label, never $0. Amounts are stored in USD; the USD/FRW
   * toggle converts them. A non-USD amount is shown in its own currency.
   */
  const formatValuation = useCallback(
    (valuation) => {
      if (!valuation) return '';
      const amount = valuation.amount;
      if (amount === null || amount === undefined || !Number.isFinite(amount)) {
        return t('valuation.notForSale');
      }

      const sourceCurrency = valuation.currency || 'USD';
      if (sourceCurrency !== 'USD') {
        try {
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: sourceCurrency,
            notation: 'compact',
            maximumFractionDigits: 1,
          }).format(amount);
        } catch {
          return `${sourceCurrency} ${formatCompact(amount, sourceCurrency, 'en')}`;
        }
      }

      const activeCurrency = currency === 'FRW' && !usdToRwf ? 'USD' : currency;
      const value = activeCurrency === 'FRW' ? amount * usdToRwf : amount;
      return formatCompact(value, activeCurrency, language);
    },
    [currency, usdToRwf, language, t],
  );

  const value = useMemo(
    () => ({ currency, setCurrency, rates, usdToRwf, formatValuation }),
    [currency, setCurrency, rates, usdToRwf, formatValuation],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used inside CurrencyProvider');
  }
  return context;
}
