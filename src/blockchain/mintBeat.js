import { Metaplex } from "@metaplex-foundation/js"
import { Connection, clusterApiUrl, PublicKey } from "@solana/web3.js"

/**
 * Creates an NFT from a beat using Metaplex
 * @param {string} metadataUri - Arweave URI of the metadata JSON
 * @returns {Promise<{mintAddress: string, signature: string}>} The mint address and transaction signature
 */
export async function mintBeat(metadataUri) {
  try {
    if (!window.xnft?.solana) {
      throw new Error('xNFT Solana connection not available')
    }

    // Get the user's wallet from xNFT runtime
    const wallet = window.xnft.solana
    
    // Create connection to Solana devnet
    const connection = new Connection(clusterApiUrl('devnet'))

    // Initialize Metaplex with xNFT wallet
    const metaplex = Metaplex.make(connection)
      .use({
        // Use xNFT wallet identity
        identity: {
          publicKey: new PublicKey(wallet.publicKey),
          signMessage: wallet.signMessage.bind(wallet),
          signTransaction: wallet.signTransaction.bind(wallet),
          signAllTransactions: wallet.signAllTransactions.bind(wallet),
        }
      })

    // Create NFT using Metaplex
    const { nft, response } = await metaplex
      .nfts()
      .create({
        uri: metadataUri,
        name: "Music Beat NFT",
        sellerFeeBasisPoints: 500, // 5% royalty
        maxSupply: 1 // Make it a 1/1 NFT
      })
      .run()

    // Return the mint address and transaction signature
    return {
      mintAddress: nft.address.toString(),
      signature: response.signature
    }

  } catch (error) {
    console.error('Failed to mint NFT:', error)
    throw error
  }
}

export default mintBeat