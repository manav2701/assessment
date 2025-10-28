// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts@5.0.0/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts@5.0.0/access/Ownable.sol";

contract ProofofOwnership is ERC721URIStorage, Ownable {
    uint256 private nextTokenId;

    constructor() ERC721("ProofofOwnership", "POO") {}

   struct Proof { 
     uint256 tokenId;
     string assetname;
     address owner;
     string tokenURI;
   }

   mapping(uint256 => Proof) private proofs;
   mapping (address => uint256[]) public ownedTokens;

   event ProofMinted(address indexed owner, uint256 indexed tokenId, string assetname, string tokenURI);

        constructor() ERC721("ProofofOwnership", "POW") Ownable(msg.sender) {
        nextTokenId = 0;
    }

    function mintProof(string memory assetname, string memory tokenURI) external {
         uint256 tokenId = nextTokenId;
         _mint(msg.sender, tokenId);
    
         proofs[tokenId] = Proof(tokenId, assetname, msg.sender, tokenURI);
         ownedTokens[msg.sender].push(tokenId);

        if (bytes(tokenURI).length > 0) {
            _setTokenURI(tokenId, tokenURI);
        }
        emit ProofMinted(msg.sender, tokenId, assetname, tokenURI);
        nextTokenId++;
    }
    function getOwnerProof(address user) external view returns (Proof[] memory) {
        uint256[] memory tokenIds = ownedTokens[user];
        Proof[] memory proofsArray = new Proof[](tokenIds.length);
        for (uint256 i = 0; i < tokenIds.length; i++) {
            proofsArray[i] = proofs[tokenIds[i]];
        }
        return proofsArray;
    }

}