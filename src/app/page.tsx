'use client'

import { useEffect } from 'react'
import { useMarketplaceListings } from '@/hooks/useMarketplaceListings'
import { NFTCard } from '@/components/ui/NFTCard'

import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt
} from 'wagmi'

import tokenAbi from '@/lib/tokenAbi.json'
import { tokenContractAddress, marketplaceContractAddress } from '@/lib/constants'
import { parseUnits } from 'viem'


export default function Home() {
  const { address } = useAccount()
  const { data: listings, isLoading } = useMarketplaceListings()

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: tokenContractAddress as `0x${string}`,
    abi: tokenAbi,
    functionName: 'allowance',
    args: address
      ? [address as `0x${string}`, marketplaceContractAddress as `0x${string}`]
      : undefined,
  })

  const safeAllowance = (allowance as bigint | null) ?? 0n
  const isApprovedForMarket = safeAllowance > 0n

  const { writeContract, data: approveHash, isPending } = useWriteContract()

  const {
    isLoading: isApproving,
    isSuccess: isApproveSuccess,
  } = useWaitForTransactionReceipt({
    hash: approveHash,
  })

  useEffect(() => {
    if (isApproveSuccess) refetchAllowance()
  }, [isApproveSuccess])

  const handleApprove = () => {
    writeContract({
      address: tokenContractAddress as `0x${string}`,
      abi: tokenAbi,
      functionName: 'approve',
      args: [
        marketplaceContractAddress,
        parseUnits('100000000000000', 18),
      ],
    })
  }


  return (
    <div className="container mx-auto py-12">

      {/* ======================= */}
      {/*       HEADER TITLE       */}
      {/* ======================= */}
      <h1 className="text-4xl font-extrabold mb-10 text-center bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text drop-shadow-lg">
        NFT Marketplace
      </h1>

      {/* Approve 버튼 */}
      {!isApprovedForMarket && (
        <div className="mb-8 flex justify-center">
          <button
            onClick={handleApprove}
            disabled={isApproving || isPending}
            className="
              px-6 py-3 rounded-xl text-white font-semibold shadow-md
              bg-gradient-to-r from-cyan-500 to-blue-600
              hover:shadow-blue-500/40 hover:scale-105 transition-all
              disabled:opacity-40 disabled:hover:scale-100
            "
          >
            {isApproving || isPending ? 'Approving...' : 'Approve MTK'}
          </button>
        </div>
      )}

      {/* 로딩 스피너 */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
        </div>
      ) : listings && listings.length > 0 ? (

        /* NFT GRID */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-7">
          {listings.map((listing) => (
            <NFTCard
              key={listing.tokenId.toString()}
              tokenId={listing.tokenId}
              price={listing.price}
              seller={listing.seller}
              isListed={listing.isListed}
            />
          ))}
        </div>

      ) : (
        <div className="text-center py-20 text-gray-400 text-lg">
          No NFTs currently listed for sale.
        </div>
      )}
    </div>
  )
}
