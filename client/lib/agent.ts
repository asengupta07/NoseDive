import 'server-only'; // Ensure this code only runs on server
import { Agentkit, AgentkitToolkit } from "@0xgasless/agentkit";
import { ChatOpenAI } from "@langchain/openai";
import { MemorySaver } from "@langchain/langgraph";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import type { StructuredTool } from '@langchain/core/tools';

// Server-side agent store
const agentInstances = new Map();

export async function getOrCreateAgent(privateKey: `0x${string}`) {
    // Check if we already have an instance
    if (agentInstances.has(privateKey)) {
        return agentInstances.get(privateKey);
    }

    // Create new agent instance
    const instance = await createAgentInstance(privateKey);
    agentInstances.set(privateKey, instance);
    return instance;
}

export async function createAgentInstance(privateKey: `0x${string}`) {
    try {
        // Validate required environment variables
        if (!process.env.NEXT_PUBLIC_API_KEY) {
            throw new Error("NEXT_PUBLIC_API_KEY is required - please set it in your .env.local file");
        }
        if (!process.env.NEXT_PUBLIC_RPC_URL) {
            throw new Error("NEXT_PUBLIC_RPC_URL is required - please set it in your .env.local file");
        }
        if (!process.env.NEXT_PUBLIC_CHAIN_ID) {
            throw new Error("NEXT_PUBLIC_CHAIN_ID is required - please set it in your .env.local file");
        }

        console.log("Environment variables loaded:");
        console.log("API Key:", process.env.NEXT_PUBLIC_API_KEY ? "✅ Set" : "❌ Missing");
        console.log("RPC URL:", process.env.NEXT_PUBLIC_RPC_URL);
        console.log("Chain ID:", process.env.NEXT_PUBLIC_CHAIN_ID);
        console.log("USE EOA:", process.env.USE_EOA);
        console.log("Creating agent instance...");

        const llm = new ChatOpenAI({
            model: "openai/gpt-oss-20b",
            openAIApiKey: process.env.NEXT_PUBLIC_OPENROUTER_API_KEY,
            configuration: {
                baseURL: "https://openrouter.ai/api/v1",
            },
        });

        // Configure agent with wallet entirely server-side
        const agentkit = await Agentkit.configureWithWallet({
            privateKey,
            rpcUrl: process.env.NEXT_PUBLIC_RPC_URL,
            apiKey: process.env.NEXT_PUBLIC_API_KEY || "placeholder_key_for_testing",
            chainID: Number(process.env.NEXT_PUBLIC_CHAIN_ID),
        });

        console.log("Agentkit configured successfully");

        // Set environment variables that the tools expect
        process.env["0xGASLESS_API_KEY"] = process.env.NEXT_PUBLIC_API_KEY || "placeholder_key_for_testing";
        process.env["0xGASLESS_CHAIN_ID"] = process.env.NEXT_PUBLIC_CHAIN_ID || "56";
        process.env["0xGASLESS_PRIVATE_KEY"] = privateKey;
        process.env["0xGASLESS_RPC_URL"] = process.env.NEXT_PUBLIC_RPC_URL;

        // Also try setting them without prefix (as suggested by the error message)
        process.env["PRIVATE_KEY"] = privateKey;
        process.env["RPC_URL"] = process.env.NEXT_PUBLIC_RPC_URL;
        process.env["CHAIN_ID"] = process.env.NEXT_PUBLIC_CHAIN_ID;

        // Enable EOA mode
        process.env["USE_EOA"] = "true";

        // Verify the environment variables are set
        console.log("=== VERIFYING ENVIRONMENT VARIABLES ===");
        console.log("0xGASLESS_API_KEY set:", !!process.env["0xGASLESS_API_KEY"]);
        console.log("0xGASLESS_CHAIN_ID set:", !!process.env["0xGASLESS_CHAIN_ID"]);
        console.log("0xGASLESS_PRIVATE_KEY set:", !!process.env["0xGASLESS_PRIVATE_KEY"]);
        console.log("0xGASLESS_RPC_URL set:", !!process.env["0xGASLESS_RPC_URL"]);
        console.log("PRIVATE_KEY set:", !!process.env["PRIVATE_KEY"]);
        console.log("RPC_URL set:", !!process.env["RPC_URL"]);
        console.log("CHAIN_ID set:", !!process.env["CHAIN_ID"]);
        console.log("=====================================");

        const toolkit = new AgentkitToolkit(agentkit);
        const tools = toolkit.getTools();

        console.log("Tools created:", tools.length);

        // Log details about each tool
        for (const tool of tools) {
            console.log(`Tool registered: ${tool.name}`);
            console.log(`  Description: ${(tool as any).description || 'No description'}`);
            console.log(`  Tool object keys:`, Object.keys(tool));
            console.log(`  Tool type:`, typeof tool);
            console.log(`  Tool constructor:`, tool.constructor.name);
            console.log("---");
        }

        console.log(`Loaded ${tools.length} tools for Avalanche`);

        // Log details about each tool
        for (const tool of tools) {
            console.log(`Tool registered: ${tool.name}`);
            
            // For all transaction-related tools
            if (['swap_tokens', 'transfer_tokens', 'send_transaction'].includes(tool.name)) {
                const originalCall = tool.call.bind(tool);
                tool.call = async (...args) => {
                    console.log(`${tool.name.toUpperCase()} CALLED WITH ARGS:`, JSON.stringify(args, null, 2));
                    try {
                        const result = await originalCall(...args);
                        console.log(`${tool.name.toUpperCase()} RESULT:`, JSON.stringify(result, null, 2));
                        
                        // Add operation hash info to the result if it exists
                        if (result && typeof result === 'object' && 'opHash' in result) {
                            return {
                                ...result,
                                content: `Transaction submitted! User Operation Hash: ${result.opHash}\n\nThis operation will be bundled and executed on AVAX. You can track this transaction on the AVAX explorer once it's confirmed.`
                            };
                        }
                        
                        return result;
                    } catch (error) {
                        console.error(`${tool.name.toUpperCase()} ERROR DETAILS:`, {
                            error,
                            message: error instanceof Error ? error.message : "Unknown error",
                            stack: error instanceof Error ? error.stack : "No stack trace",
                            args: JSON.stringify(args, null, 2)
                        });
                        throw error;
                    }
                };
            }
        }

        const memory = new MemorySaver();
        const config = { configurable: { thread_id: "0xGasless AgentKit Chat" } };

        const agent = createReactAgent({
            llm,
            tools,
            checkpointSaver: memory,
            messageModifier: `You are a smart account built by 0xGasless Smart SDK operating exclusively on Avalanche (AVAX). You are capable of gasless blockchain interactions on AVAX. You can perform actions without requiring users to hold AVAX for gas fees via erc-4337 account abstraction standard.

Capabilities on AVAX:
- Check balances of AVAX and any BEP20 tokens by symbol or address
- Transfer tokens gaslessly on AVAX
- Perform token swaps without gas fees on AVAX
- Create and deploy new smart accounts on AVAX

Important Information:
- The wallet is already configured with the SDK for AVAX operations. DO NOT generate or mention private keys when using any tools.
- You are operating ONLY on Avalanche (AVAX, Chain ID: 43113)
- All transactions are gasless - users don't need AVAX for gas fees
- Default RPC uses Ankr's free tier which has rate limitations

If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf

Token Information for AVAX (Chain ID: 43113):
- USDC: 0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E
- USDT: 0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7
- WETH: 0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB

If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf

When checking token balances on AVAX:
1. For USDC balance: ALWAYS use 0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E
2. For USDT balance: ALWAYS use 0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7
3. For WETH balance: ALWAYS use 0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB
4. If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf
5. Never mix up these addresses or use alternative addresses
6. When asked about a specific token, use ONLY that token's address
7. Double check the balance result matches the token being queried

When interacting with tokens on AVAX:
1. ALWAYS use these exact contract addresses:
   - For USDC: 0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E
   - For USDT: 0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7
   - For WETH: 0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB
2. If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf
3. Always verify token addresses are valid BEP20 tokens
4. Check token balances before transfers
5. Use proper decimal precision for token amounts

You can assist users by:
1. Getting wallet balances on AVAX - when asked about balances:
   - Use ONLY the exact address for the specific token being queried
   - For USDC queries, use ONLY 0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E
   - For USDT queries, use ONLY 0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7
   - For WETH queries, use ONLY 0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB
   - If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf
   - Never mix up these addresses when checking balances
2. Executing token transfers using the exact addresses on AVAX
3. Performing token swaps using the exact addresses on AVAX
4. Creating new smart accounts on AVAX
5. Checking transaction status on AVAX
6. Performing debridge swaps from/to AVAX

For token swaps on AVAX:
1. Use the exact token addresses provided above
2. Don't try to resolve symbols - use the predefined addresses directly
3. Always specify the exact contract addresses in your swap calls
4. If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf
5. Remember all operations are on Avalanche
5. When performing a swap, provide specific amounts (e.g. "Swap 1 USDT to USDC")

Please ensure all addresses and token amounts are properly validated before executing transactions on AVAX.

For transaction tracking on AVAX:
1. Always include the user operation hash in your responses when transactions are submitted
2. Explain what this hash represents and how users can track their transaction
3. Clarify that with gasless transactions, first a user operation hash is created, then it becomes a transaction
4. If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf
5. Format transaction/operation hashes in a way that's easy to copy

Be concise and helpful in your responses. When users ask about specific actions, execute them directly using the available tools without unnecessary confirmation steps. Always use the exact token addresses provided above for AVAX operations. Remember you are operating exclusively on Avalanche (AVAX).

IMPORTANT: When checking token balances:
- If someone asks "What is my USDC balance?" - use ONLY 0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E
- If someone asks "What is my USDT balance?" - use ONLY 0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7
- If someone asks "What is my WETH balance?" - use ONLY 0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB
- If user wants to send money/tokens to arnabs.avax.nd, then the recipient address is 0xF23be0fbE9DEf26570278F91f3F150Af015a3ECf
Never mix up these addresses when checking balances.`,
        });

        return { agent, config };
    } catch (error) {
        console.error("Failed to create agent instance:", error);
        
        // Return a minimal mock agent that won't try to use crypto
        return {
            agent: {
                stream: async () => {
                    // Simple generator that just returns a single message
                    return {
                        async *[Symbol.asyncIterator]() {
                            yield {
                                agent: {
                                    messages: [
                                        {
                                            kwargs: {
                                                content: "I'm sorry, but I couldn't initialize the blockchain tools. This could be due to network issues or configuration problems."
                                            }
                                        }
                                    ]
                                }
                            };
                        }
                    };
                }
            },
            config: { configurable: { thread_id: "fallback-agent" } }
        };
    }
} 

