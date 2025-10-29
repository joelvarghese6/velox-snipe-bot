

import { Bot, Context } from "grammy";
import { Menu } from "@grammyjs/menu";
import { createBalanceMessage, snipeMessage } from "./constants/messages.js";
import { backButton, mainMenu, retryMenu, sellMenu, snipeMenu } from "./menus/menus.js";
import { isValidSolanaAddress, createWallet } from "./helpers/wallet.js";
import { initialSnipeData } from "./constants/constant.js";
import type { SessionData, MyContext } from "./helpers/types.js";

// Create an instance of the `Bot` class and pass your bot token to it.
const bot = new Bot<MyContext>("8384329226:AAFLLK95ij8_UFr8hdipYUDmhdxJzR7sL9o"); // <-- put your bot token between the ""

// Simple session storage (in production, use a proper database)
const sessions = new Map<number, SessionData>();

// Middleware to handle sessions
bot.use(async (ctx, next) => {
    const userId = ctx.from?.id;
    if (!userId) return;
    
    if (!sessions.has(userId)) {
        try {
            // Create a new keypair for the user on first interaction
            const keypair = createWallet();
            sessions.set(userId, { 
                keypair,
                snipeData: { ...initialSnipeData }
            });
        } catch (error) {
            console.error(`Failed to create wallet for user ${userId}:`, error);
            // Still create session without keypair, but log the error
            sessions.set(userId, {
                snipeData: { ...initialSnipeData }
            });
        }
    }
    
    ctx.session = sessions.get(userId)!;
    await next();
});


// register and use menu's
mainMenu.register(sellMenu);
mainMenu.register(backButton);
mainMenu.register(snipeMenu);
bot.use(mainMenu);
bot.use(retryMenu);

// Handle the /start command.
bot.command("start", async (ctx) => {
    if (!ctx.session.keypair) {
        await ctx.reply("❌ Wallet not found. Please try again.");
        return;
    }
    
    const balanceMessage = await createBalanceMessage(ctx.session.keypair.publicKey);
    await ctx.reply(balanceMessage, {
        reply_markup: mainMenu,
        parse_mode: "HTML",
    });
});

// Handle token address input
bot.on("message:text", async (ctx) => {
    const message = ctx.message.text;
    
    // Check if user is waiting for token address
    if (ctx.session.waitingForTokenAddress) {
        // Validate the token address
        if (isValidSolanaAddress(message)) {
            ctx.session.tokenAddress = message;
            ctx.session.waitingForTokenAddress = false;
            
            await ctx.reply(`✅ Valid token address received: ${message}\n\nWhat would you like to do next?`, {
                reply_markup: mainMenu,
                parse_mode: "HTML"
            });
        } else {
            await ctx.reply("❌ Invalid Solana address. Please enter a valid token address:", {reply_markup: retryMenu});
            ctx.session.waitingForTokenAddress = false;
        }
    }
    // Handle snipe token address input
    else if (ctx.session.waitingForSnipeTokenAddress) {
        // Validate the token address
        if (isValidSolanaAddress(message)) {
            if (!ctx.session.snipeData) {
                ctx.session.snipeData = { ...initialSnipeData };
            }
            ctx.session.snipeData.tokenAddress = message;
            ctx.session.waitingForSnipeTokenAddress = false;
            
            await ctx.reply(snipeMessage, {
                reply_markup: snipeMenu,
                parse_mode: "HTML"
            });
        } else {
            await ctx.reply("❌ Invalid Solana token address. Please enter a valid token address (base58 encoded).");
        }
    }
    // Handle snipe amount input
    else if (ctx.session.waitingForSnipeAmount) {
        const amount = parseFloat(message);
        if (!isNaN(amount) && amount > 0) {
            if (!ctx.session.snipeData) {
                ctx.session.snipeData = { ...initialSnipeData };
            }
            ctx.session.snipeData.amount = amount;
            ctx.session.waitingForSnipeAmount = false;
            
            await ctx.reply(snipeMessage, {
                reply_markup: snipeMenu,
                parse_mode: "HTML"
            });
        } else {
            await ctx.reply("❌ Invalid amount. Please enter a valid number greater than 0.");
        }
    }
    // Handle snipe slippage input
    else if (ctx.session.waitingForSnipeSlippage) {
        const slippage = parseFloat(message);
        if (!isNaN(slippage) && slippage >= 0 && slippage <= 100) {
            if (!ctx.session.snipeData) {
                ctx.session.snipeData = { ...initialSnipeData };
            }
            ctx.session.snipeData.slippage = slippage;
            ctx.session.waitingForSnipeSlippage = false;
            
            await ctx.reply(snipeMessage, {
                reply_markup: snipeMenu,
                parse_mode: "HTML"
            });
        } else {
            await ctx.reply("❌ Invalid slippage. Please enter a number between 0 and 100.");
        }
    }
    // Handle snipe tip input
    else if (ctx.session.waitingForSnipeTip) {
        const tip = parseFloat(message);
        if (!isNaN(tip) && tip >= 0) {
            if (!ctx.session.snipeData) {
                ctx.session.snipeData = { ...initialSnipeData };
            }
            ctx.session.snipeData.tip = tip;
            ctx.session.waitingForSnipeTip = false;
            
            await ctx.reply(snipeMessage, {
                reply_markup: snipeMenu,
                parse_mode: "HTML"
            });
        } else {
            await ctx.reply("❌ Invalid tip amount. Please enter a valid number greater than or equal to 0.");
        }
    }
    // Handle snipe gas input
    else if (ctx.session.waitingForSnipeGas) {
        const gas = parseFloat(message);
        if (!isNaN(gas) && gas >= 0) {
            if (!ctx.session.snipeData) {
                ctx.session.snipeData = { ...initialSnipeData };
            }
            ctx.session.snipeData.gas = gas;
            ctx.session.waitingForSnipeGas = false;
            
            await ctx.reply(snipeMessage, {
                reply_markup: snipeMenu,
                parse_mode: "HTML"
            });
        } else {
            await ctx.reply("❌ Invalid gas amount. Please enter a valid number greater than or equal to 0.");
        }
    }
    else {
        // Handle other messages when not in conversation
        if (!ctx.session.keypair) {
            await ctx.reply("❌ Wallet not found. Please try again.");
            return;
        }
        
        const balanceMessage = await createBalanceMessage(ctx.session.keypair.publicKey);
        await ctx.reply(balanceMessage, {
            reply_markup: mainMenu,
            parse_mode: "HTML"
        });
    }
});


// Start the bot.
bot.start();