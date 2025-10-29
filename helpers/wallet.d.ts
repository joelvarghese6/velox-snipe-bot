import { Keypair, PublicKey } from "@solana/web3.js";
export declare const isValidSolanaAddress: (addressString: string) => boolean;
export declare const createWallet: () => Keypair;
export declare const getWalletBalance: (publicKey: PublicKey) => Promise<{
    sol: number;
    usd: number;
}>;
//# sourceMappingURL=wallet.d.ts.map