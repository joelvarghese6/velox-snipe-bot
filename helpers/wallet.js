import { Keypair, PublicKey, Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";
export const isValidSolanaAddress = (addressString) => {
    try {
        new PublicKey(addressString);
        return true;
    }
    catch (error) {
        return false;
    }
};
export const createWallet = () => {
    try {
        const keyPair = Keypair.generate();
        return keyPair;
    }
    catch (error) {
        console.error('Failed to generate wallet keypair:', error);
        throw new Error('Unable to create wallet. Please try again.');
    }
};
export const getWalletBalance = async (publicKey) => {
    try {
        // Connect to Solana mainnet
        const connection = new Connection('https://api.mainnet-beta.solana.com', 'confirmed');
        // Get balance in lamports
        const balance = await connection.getBalance(publicKey);
        // Convert lamports to SOL
        const sol = balance / LAMPORTS_PER_SOL;
        // For now, we'll use a placeholder USD value
        // In production, you'd want to fetch real-time SOL price from an API
        const usd = sol * 100; // Placeholder: assuming $100 per SOL
        return { sol, usd };
    }
    catch (error) {
        console.error('Failed to get wallet balance:', error);
        return { sol: 0, usd: 0 };
    }
};
//# sourceMappingURL=wallet.js.map