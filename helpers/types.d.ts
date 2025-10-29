import { Context } from "grammy";
import { Keypair } from "@solana/web3.js";
export interface SessionData {
    waitingForTokenAddress?: boolean;
    waitingForSnipeAmount?: boolean;
    waitingForSnipeSlippage?: boolean;
    waitingForSnipeTip?: boolean;
    waitingForSnipeGas?: boolean;
    waitingForSnipeTokenAddress?: boolean;
    tokenAddress?: string;
    keypair?: Keypair;
    snipeData?: SniperDataProps;
}
export type MyContext = Context & {
    session: SessionData;
};
export type SniperDataProps = {
    amount: number;
    slippage: number;
    tip: number;
    gas: number;
    tokenAddress?: string;
};
//# sourceMappingURL=types.d.ts.map