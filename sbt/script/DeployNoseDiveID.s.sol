// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script, console2} from "forge-std/Script.sol";
import {NoseDiveID} from "../src/NoseDiveID.sol";

contract DeployNoseDiveID is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        console2.log("Deploying NoseDiveID contract...");
        console2.log("Deployer address:", deployer);

        vm.startBroadcast(deployerPrivateKey);

        NoseDiveID noseDiveID = new NoseDiveID();

        vm.stopBroadcast();

        console2.log("NoseDiveID deployed at:", address(noseDiveID));
        console2.log("Contract name:", noseDiveID.name());
        console2.log("Contract symbol:", noseDiveID.symbol());

        // Optional: Mint a test username for the deployer
        vm.startBroadcast(deployerPrivateKey);
        try noseDiveID.mint("deployer") returns (uint256 tokenId) {
            console2.log(
                "Test username 'deployer' minted with token ID:",
                tokenId
            );
            console2.log("Full label:", noseDiveID.labelOf(deployer));
        } catch Error(string memory reason) {
            console2.log("Failed to mint test username:", reason);
        }
        vm.stopBroadcast();
    }
}

contract DeployNoseDiveIDWithVerification is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        // Network configuration - adjust these values based on your target network
        string memory rpcUrl = vm.envString("RPC_URL");
        string memory chainId = vm.envString("CHAIN_ID");
        string memory explorerUrl = vm.envString("EXPLORER_URL");

        console2.log("Deploying NoseDiveID contract with verification...");
        console2.log("Network RPC:", rpcUrl);
        console2.log("Chain ID:", chainId);
        console2.log("Explorer:", explorerUrl);
        console2.log("Deployer address:", deployer);

        vm.startBroadcast(deployerPrivateKey);

        NoseDiveID noseDiveID = new NoseDiveID();

        vm.stopBroadcast();

        console2.log("NoseDiveID deployed at:", address(noseDiveID));
        console2.log("Contract name:", noseDiveID.name());
        console2.log("Contract symbol:", noseDiveID.symbol());

        // Instructions for verification
        console2.log("\n=== Verification Instructions ===");
        console2.log(
            "1. Wait for deployment to be confirmed on the blockchain"
        );
        console2.log("2. Run the following command to verify the contract:");
        console2.log("forge verify-contract");
        console2.log("Contract:", address(noseDiveID));
        console2.log("Source:", "src/NoseDiveID.sol:NoseDiveID");
        console2.log("Chain ID:", chainId);
        console2.log(
            "\nOr use the block explorer's verification interface at:",
            explorerUrl
        );
    }
}

contract DeployNoseDiveIDToAvalanche is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        console2.log("Deploying NoseDiveID contract to Avalanche...");
        console2.log("Deployer address:", deployer);

        vm.startBroadcast(deployerPrivateKey);

        NoseDiveID noseDiveID = new NoseDiveID();

        vm.stopBroadcast();

        console2.log("NoseDiveID deployed at:", address(noseDiveID));
        console2.log("Contract name:", noseDiveID.name());
        console2.log("Contract symbol:", noseDiveID.symbol());

        // Mint a test username for the deployer
        vm.startBroadcast(deployerPrivateKey);
        try noseDiveID.mint("deployer") returns (uint256 tokenId) {
            console2.log(
                "Test username 'deployer' minted with token ID:",
                tokenId
            );
            console2.log("Full label:", noseDiveID.labelOf(deployer));
        } catch Error(string memory reason) {
            console2.log("Failed to mint test username:", reason);
        }
        vm.stopBroadcast();

        console2.log("\n=== Avalanche Deployment Complete ===");
        console2.log("Contract address:", address(noseDiveID));
        console2.log("Network: Avalanche C-Chain");
        console2.log("Gas used: Check transaction details on Snowtrace");
    }
}
