import { Menu } from "@grammyjs/menu";
import { createBalanceMessage, helpMessage, snipeMessage } from "../constants/messages.js";
import { Context } from "grammy";
import type { MyContext } from "../helpers/types.js";


export const mainMenu = new Menu<MyContext>("my-menu-identifier")
    .text("🛒 Buy", (ctx) => {
        // Set the conversation state to wait for token address
        ctx.session.waitingForTokenAddress = true;
        ctx.reply("🔍 Enter the token address you want to buy:");
    })
    .submenu("💰 Sell", "sell-menu", (ctx) => {
        ctx.editMessageText("You do not have any tokens yet! Start trading in the Buy menu.", { parse_mode: "HTML" });
    }).row()
    .submenu("🎯 Sniper", "snipe-menu", (ctx) => ctx.editMessageText(snipeMessage, { parse_mode: "HTML" })).row()
    .text("💸 Withdraw", (ctx) => ctx.reply("You pressed B!"))
    .submenu("❓ Help", "back-button", (ctx) => {
        ctx.editMessageText(helpMessage, { parse_mode: "HTML" });
    })
    .text("🔄 Refresh", (ctx) => ctx.reply("You pressed B!")).row()
    .text("⚙️ Settings", (ctx) => ctx.reply("You pressed B!"))

export const sellMenu = new Menu<MyContext>("sell-menu")
    .back("Go Back", async (ctx) => {
        if (!ctx.session.keypair) {
            await ctx.editMessageText("❌ Wallet not found. Please try again.");
            return;
        }
        const balanceMessage = await createBalanceMessage(ctx.session.keypair.publicKey);
        await ctx.editMessageText(balanceMessage, { parse_mode: "HTML" });
    })
    .text("Refresh", (ctx) => ctx.reply("Powered by grammY"))

export const retryMenu = new Menu<MyContext>("retry-menu").text("Retry", (ctx) => {
    // Set the conversation state to wait for token address
    ctx.session.waitingForTokenAddress = true;
    ctx.reply("🔍 Enter the token address you want to buy:");
})

export const backButton = new Menu<MyContext>("back-button").back("back", async (ctx) => {
    if (!ctx.session.keypair) {
        await ctx.editMessageText("❌ Wallet not found. Please try again.");
        return;
    }
    const balanceMessage = await createBalanceMessage(ctx.session.keypair.publicKey);
    await ctx.editMessageText(balanceMessage, { parse_mode: "HTML" });
});

export const snipeMenu = new Menu<MyContext>("snipe-menu")
    .text((ctx) => `🔗 Token Address - ${ctx.session.snipeData?.tokenAddress ? ctx.session.snipeData.tokenAddress.substring(0, 8) + '...' : 'Not set'}`, (ctx) => {
        ctx.session.waitingForSnipeTokenAddress = true;
        ctx.reply("Enter the token address you want to snipe. This should be a valid Solana token address (base58 encoded).");
    })
    .text((ctx) => `💰 Snipe Amount - ${ctx.session.snipeData?.amount || 'Not set'} SOL`, (ctx) => {
        ctx.session.waitingForSnipeAmount = true;
        ctx.reply("Enter the amount of SOL to use for each auto-snipe. For example, entering *0.3* means the bot will use 0.3 SOL to buy every new filtered pair.");
    }).row()
    .text((ctx) => `📈 Snipe Slippage - ${ctx.session.snipeData?.slippage || 'Not set'}%`, (ctx) => {
        ctx.session.waitingForSnipeSlippage = true;
        ctx.reply("Enter the slippage percentage for each auto-snipe. For example, entering *40* means the bot will allow up to 40% slippage when executing a buy.");
    })
    .text((ctx) => `🎁 Snipe Tip - ${ctx.session.snipeData?.tip || 'Not set'} SOL`, (ctx) => {
        ctx.session.waitingForSnipeTip = true;
        ctx.reply("Enter the tip amount in SOL for each successful auto-snipe. For example, entering *0.1* means 0.1 SOL will be sent as a tip after each successful buy.");
    }).row()
    .text((ctx) => `⚡ Snipe Gas - ${ctx.session.snipeData?.gas || 'Not set'} SOL`, (ctx) => {
        ctx.session.waitingForSnipeGas = true;
        ctx.reply("Enter the auto-snipe gas (priority fee) amount. Higher gas increases your transaction priority and helps your snipe execute faster.");
    }).row()
    .text("✅ Create Snipe", (ctx) => {
        if (!ctx.session.snipeData?.tokenAddress || !ctx.session.snipeData?.amount || !ctx.session.snipeData?.slippage || !ctx.session.snipeData?.tip || !ctx.session.snipeData?.gas) {
            ctx.reply("❌ Please configure all snipe settings (token address, amount, slippage, tip, gas) before creating a snipe.");
            return;
        }
        ctx.reply("✅ Snipe created successfully! The bot will now auto-snipe based on your settings.");
    }).row()
    .back("Go Back", async (ctx) => {
        if (!ctx.session.keypair) {
            await ctx.editMessageText("❌ Wallet not found. Please try again.");
            return;
        }
        const balanceMessage = await createBalanceMessage(ctx.session.keypair.publicKey);
        await ctx.editMessageText(balanceMessage, { parse_mode: "HTML" });
    });
