import { PublicKey } from "@solana/web3.js";
import { getWalletBalance } from "../helpers/wallet.js";
export const createBalanceMessage = async (publicKey) => {
    const balance = await getWalletBalance(publicKey);
    const address = publicKey.toString();
    return `Solana · 🅴 (https://solscan.io/account/${address})
${address}  (Tap to copy)
Balance: ${balance.sol.toFixed(4)} SOL ($${balance.usd.toFixed(2)})
—
Click on the Refresh button to update your current balance.

Join our Telegram group @trojan and follow us on Twitter (https://twitter.com/TrojanOnSolana)!`;
};
export const helpMessage = `📚 Volex FAQ

🚀 Getting Started
Volex is your Solana trading bot. Type /start to create a wallet and begin trading tokens instantly.

⚡ Features
• Buy, sell & swap tokens
• Auto-snipe new launches
• Real-time PnL tracking

💰 Fees & Referrals
0.9% per trade. No subscriptions. Find your referral link in /start → 💰 Referrals to earn rewards.

🔒 Security Tips
• Enable Security PIN in Settings
• Never share private keys
• Only use official links - never search for bots
• Admins NEVER DM first

⚠️ Common Issues
• Slippage error? Increase slippage or reduce trade size
• Insufficient balance? Add SOL or lower amount
• Timeout? Raise priority fee in Settings
• Wrong PnL? Check Solscan - fees are included

💡 Trading Tips
Start small. Keep extra SOL for gas. Use 1-5% slippage. Trade responsibly.

Need help? Join our community for support!`;
export const snipeMessage = `🎯 Sniper Configuration

Configure your auto-snipe settings below. The bot will automatically buy tokens based on your criteria when new pairs are detected.

Required Settings:
🔗 Token Address - Set the specific token you want to snipe
💰 Snipe Amount - SOL amount to use for each snipe
📈 Slippage - Maximum price impact tolerance (0-100%)
🎁 Snipe Tip - Optional tip amount in SOL for successful snipes
⚡ Snipe Gas - Priority fee to speed up transactions

How it works:
1. Configure all settings above
2. Click "✅ Create Snipe" to activate
3. Bot monitors for new token pairs matching your criteria
4. Automatically executes buy orders when conditions are met

Tips:
• Higher gas = faster execution
• Set reasonable slippage (5-20% recommended)
• Keep some SOL for gas fees
• Monitor your snipe performance regularly

Click any setting above to configure it!`;
//# sourceMappingURL=messages.js.map