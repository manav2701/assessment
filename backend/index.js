import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { ethers } from "ethers";
import fs from "fs";
import PinataSDK from "@pinata/sdk";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// IPFS SETUP 
const pinata = new PinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY,
});

const provider = new ethers.JsonRpcProvider(process.env.PROVIDER_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const abi = JSON.parse(fs.readFileSync("./abi/ProofOfOwnership.json", "utf-8"));
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);

const storage = multer.memoryStorage();
const upload = multer({ storage });

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const result = await pinata.pinFileToIPFS(file.stream);
    const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`;
    return res.json({ ipfsUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "IPFS upload failed" });
  }
});

app.post("/mint", async (req, res) => {
  try {
    const { assetname, tokenURI } = req.body;
    if (!assetname || !tokenURI)
      return res.status(400).json({ error: "Missing fields" });

    const tx = await contract.mintProof(assetname, tokenURI);
    const receipt = await tx.wait();

    res.json({ message: "Mint successful", txHash: receipt.hash });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Minting failed", details: err.message });
  }
});

app.get("/proofs/:address", async (req, res) => {
  try {
    const address = req.params.address;
    const proofs = await contract.getOwnerProof(address);
    const formatted = proofs.map((p) => ({
      tokenId: Number(p.tokenId),
      assetname: p.assetname,
      owner: p.owner,
      tokenURI: p.tokenURI,
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error fetching proofs" });
  }
});


app.get("/verify/:tokenId", async (req, res) => {
  try {
    const tokenId = req.params.tokenId;
    const proof = await contract.proofs(tokenId);
    if (proof.owner === ethers.ZeroAddress)
      return res.json({ verified: false, message: "Proof not found" });

    res.json({
      verified: true,
      tokenId: Number(proof.tokenId),
      assetname: proof.assetname,
      owner: proof.owner,
      tokenURI: proof.tokenURI,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Verification failed" });
  }
});


app.get("/", (req, res) => {
  res.send("Proof of Ownership Backend Running ✅");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
