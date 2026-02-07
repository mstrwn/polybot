import React, { useState } from 'react';
import { Key, Unlock, AlertCircle } from 'lucide-react';
import { useWalletStore } from '../../stores/useWalletStore';

export const WalletConnect = () => {
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const connect = useWalletStore((state) => state.connect);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Очищаем ключ от пробелов и лишних символов
      let cleanKey = privateKey.trim();

      // Если пользователь забыл добавить 0x, библиотека ethers.js может ругаться,
      // а может и нет (зависит от версии).
      // Но для надежности: если длина 64 символа (чистый hex), добавим 0x сами.
      if (!cleanKey.startsWith('0x') && cleanKey.length === 64) {
        cleanKey = '0x' + cleanKey;
      }

      // Простейшая проверка длины (66 символов вместе с 0x)
      if (cleanKey.length !== 66) {
          throw new Error("Неверная длина ключа. Проверьте, что скопировали полностью.");
      }

      await connect(cleanKey);
    } catch (err: any) {
      console.error(err);
      setError("Неверный ключ. Проверьте правильность.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-matrix-border-primary bg-matrix-bg-tertiary p-6 rounded-lg shadow-[0_0_15px_rgba(0,255,0,0.1)] max-w-md w-full">
      <div className="flex items-center gap-3 mb-6 text-matrix-text-primary border-b border-matrix-border-secondary pb-2">
        <Key size={24} />
        <h2 className="text-xl font-bold">ACCESS CONTROL</h2>
      </div>

      <form onSubmit={handleConnect} className="space-y-4">
        <div>
          <label className="block text-xs text-matrix-text-secondary mb-1">
            ENTER PRIVATE KEY
          </label>
          <div className="relative">
            <input
              type="password"
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              className="w-full bg-black border border-matrix-border-secondary text-matrix-text-primary px-4 py-2 rounded focus:outline-none focus:border-matrix-border-primary focus:shadow-[0_0_10px_rgba(0,255,0,0.3)] transition-all font-mono placeholder-matrix-text-muted/30"
              placeholder="Paste your private key here..." 
            />
            <div className="absolute right-3 top-2.5 text-matrix-text-muted">
                <Unlock size={16} />
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-matrix-status-error text-sm bg-matrix-bg-secondary p-2 rounded border border-matrix-status-error/30">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded font-bold tracking-wider transition-all
            ${loading 
              ? 'bg-matrix-bg-secondary text-matrix-text-muted cursor-wait' 
              : 'bg-matrix-border-primary text-black hover:bg-matrix-text-secondary hover:shadow-[0_0_15px_rgba(0,255,0,0.5)]'
            }`}
        >
          {loading ? 'AUTHENTICATING...' : 'INITIALIZE UPLINK'}
        </button>
      </form>
      
      <div className="mt-4 text-[10px] text-matrix-text-muted text-center opacity-60">
        KEYS ARE STORED IN MEMORY ONLY. REFRESH TO WIPE.
      </div>
    </div>
  );
};