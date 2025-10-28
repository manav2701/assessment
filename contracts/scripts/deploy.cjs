const { ethers } = require("hardhat");

async function main() {
    try {
        console.log("Starting deployment...");
        
        const Proof = await ethers.getContractFactory("ProofofOwnership");
        console.log("Contract factory created");
        
        const proof = await Proof.deploy();
        console.log("Deployment transaction sent");
        
        await proof.waitForDeployment();
        const address = await proof.getAddress();
        console.log("ProofofOwnership deployed to:", address);
        
        return address;
    } catch (error) {
        console.error("Deployment failed:");
        console.error(error);
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });