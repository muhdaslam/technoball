import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(() => {});

/** Wrap an app to enable useToast()(message, isError). */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((text, error = false) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, text, error }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), error ? 4200 : 2200);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toasts">
        {toasts.map((t) => <div key={t.id} className={t.error ? 'toast err' : 'toast'} role={t.error ? 'alert' : 'status'}>{t.text}</div>)}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
