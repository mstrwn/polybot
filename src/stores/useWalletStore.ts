import { create } from 'zustand';
import { ethers } from 'ethers';

// Адреса на сети Polygon
const POLYGON_RPC = "https://polygon-rpc.com";
const USDC_CONTRACT_ADDRESS = "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174"; // Настоящий USDC на Polygon

// Минимальный ABI, чтобы спросить баланс
const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)"
];

interface WalletState {
  address: string | null;
  maticBalance: string | null; // Баланс на газ
  usdcBalance: string | null;  // Баланс для торговли
  isConnected: boolean;
  wallet: ethers.Wallet | null;
  
  connect: (privateKey: string) => Promise<void>;
  disconnect: () => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  address: null,
  maticBalance: null,
  usdcBalance: null,
  isConnected: false,
  wallet: null,

  connect: async (privateKey: string) => {
    try {
      const provider = new ethers.JsonRpcProvider(POLYGON_RPC);
      const wallet = new ethers.Wallet(privateKey, provider);
      const address = await wallet.getAddress();

      // 1. Получаем MATIC (Нативный баланс для газа)
      const maticBigInt = await provider.getBalance(address);
      const maticBalance = (+ethers.formatEther(maticBigInt)).toFixed(4);

      // 2. Получаем USDC (Токен для ставок)
      const usdcContract = new ethers.Contract(USDC_CONTRACT_ADDRESS, ERC20_ABI, provider);
      const usdcBigInt = await usdcContract.balanceOf(address);
      // У USDC 6 знаков после запятой, а не 18!
      const usdcBalance = (+ethers.formatUnits(usdcBigInt, 6)).toFixed(2);

      console.log(`✅ Connected: ${address}`);
      console.log(`⛽ Gas: ${maticBalance} MATIC`);
      console.log(`💰 Bank: ${usdcBalance} USDC`);

      set({ 
        address, 
        maticBalance, 
        usdcBalance, 
        isConnected: true, 
        wallet 
      });

    } catch (error) {
      console.error("Connection failed:", error);
      throw error;
    }
  },

  disconnect: () => set({ 
    address: null, 
    maticBalance: null, 
    usdcBalance: null, 
    isConnected: false, 
    wallet: null 
  }),
}));