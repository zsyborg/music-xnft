export default function MintSuccessModal({
  isOpen,
  onClose,
  mintAddress,
  signature,
  audioUrl,
  metadataUrl
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg border border-white/20 p-6 max-w-lg w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">NFT Created Successfully!</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-300 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-white font-medium mb-1">NFT Mint Address</h3>
            <a 
              href={`https://explorer.solana.com/address/${mintAddress}?cluster=devnet`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 break-all"
            >
              {mintAddress}
            </a>
          </div>

          <div>
            <h3 className="text-white font-medium mb-1">Transaction</h3>
            <a 
              href={`https://explorer.solana.com/tx/${signature}?cluster=devnet`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 break-all"
            >
              {signature}
            </a>
          </div>

          <div>
            <h3 className="text-white font-medium mb-1">Audio File</h3>
            <a 
              href={audioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 break-all"
            >
              {audioUrl}
            </a>
          </div>

          <div>
            <h3 className="text-white font-medium mb-1">Metadata</h3>
            <a 
              href={metadataUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 break-all"
            >
              {metadataUrl}
            </a>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 px-4 py-2 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  )
}