import {
    Liquidity,
    type LiquidityPoolKeysV4,
    Percent,
    Token,
    TokenAmount,
  } from "@raydium-io/raydium-sdk";
  import {
    appendTransactionMessageInstructions,
    compileTransaction,
    createTransactionMessage,
    getBase64EncodedWireTransaction,
    getTransactionDecoder,
    getBase64Encoder,
    pipe,
    setTransactionMessageFeePayerSigner,
    setTransactionMessageLifetimeUsingBlockhash,
    signTransaction,
    address,
  } from "@solana/kit";
  import {
    ComputeBudgetProgram,
    Connection,
    Keypair,
    PublicKey,
  } from "@solana/web3.js";
  import {
    createAssociatedTokenAccountIdempotentInstruction,
    TOKEN_PROGRAM_ID,
  } from "@solana/spl-token";
  
  const GATEWAY_ENDPOINT = `https://tpg.sanctum.so/v1/mainnet?apiKey=${process.env.GATEWAY_API_KEY}`;
  
  export async function buyTokenWithGateway(
    connection: Connection,
    wallet: Keypair,
    poolKeys: LiquidityPoolKeysV4,
    quoteAta: PublicKey,
    mintAta: PublicKey,
    quoteToken: Token,
    baseToken: Token,
    quoteAmount: TokenAmount,
    slippage: number
  ) {
    // --- Fetch on-chain pool info
    const poolInfo = await Liquidity.fetchInfo({ connection, poolKeys });
    const slippagePercent = new Percent(slippage, 100);
  
    // --- Calculate expected output
    const { minAmountOut } = Liquidity.computeAmountOut({
      poolKeys,
      poolInfo,
      amountIn: quoteAmount,
      currencyOut: baseToken,
      slippage: slippagePercent,
    });
  
    // --- Create Raydium swap instruction
    const { innerTransaction } = Liquidity.makeSwapFixedInInstruction(
      {
        poolKeys,
        userKeys: {
          tokenAccountIn: quoteAta,
          tokenAccountOut: mintAta,
          owner: wallet.publicKey,
        },
        amountIn: quoteAmount.raw,
        minAmountOut: minAmountOut.raw,
      },
      poolKeys.version
    );
  
    // --- Create transaction message (v0)
    const unsignedTransaction = pipe(
      createTransactionMessage({ version: 0 }),
      (txm) =>
        appendTransactionMessageInstructions(
          [
            {
              programAddress: address(ComputeBudgetProgram.programId),
              ...ComputeBudgetProgram.setComputeUnitLimit({ units: 300000 }),
            },
            {
              programAddress: address(ComputeBudgetProgram.programId),
              ...ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 50000 }),
            },
            {
              programAddress: address(TOKEN_PROGRAM_ID),
              ...createAssociatedTokenAccountIdempotentInstruction(
                wallet.publicKey,
                mintAta,
                wallet.publicKey,
                baseToken.mint
              ),
            },
            ...innerTransaction.instructions.map(ix => ({
              programAddress: address(ix.programId),
              ...ix,
            })),
          ],
          txm
        ),
      (txm) => setTransactionMessageFeePayerSigner(wallet, txm),
      // Set dummy blockhash; Sanctum will replace it
      (m) =>
        setTransactionMessageLifetimeUsingBlockhash(
          {
            blockhash: "11111111111111111111111111111111",
            lastValidBlockHeight: 1000n,
          },
          m
        ),
      compileTransaction
    );
  
    // --- Ask Sanctum Gateway to wrap with latest blockhash and fees
    const buildResponse = await fetch(GATEWAY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: "buy-token",
        jsonrpc: "2.0",
        method: "buildGatewayTransaction",
        params: [getBase64EncodedWireTransaction(unsignedTransaction), {}],
      }),
    });
  
    if (!buildResponse.ok) throw new Error("Failed to build gateway transaction");
  
    const {
      result: { transaction: encodedTransaction },
    } = await buildResponse.json();
  
    const transaction = getTransactionDecoder().decode(
      getBase64Encoder().encode(encodedTransaction)
    );
  
    // --- Sign with user's wallet
    const signedTx = await signTransaction([wallet], transaction);
  
    // --- Send through Sanctum Gateway
    const sendResponse = await fetch(GATEWAY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: "buy-token",
        jsonrpc: "2.0",
        method: "sendTransaction",
        params: [getBase64EncodedWireTransaction(signedTx)],
      }),
    });
  
    if (!sendResponse.ok) throw new Error("Failed to send transaction");
    const data = await sendResponse.json();
  
    console.log("✅ Buy transaction sent:", data);
    return data;
  }
  