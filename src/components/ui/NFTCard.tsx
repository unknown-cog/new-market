'use client'

import { useState } from 'react'
import { useNFTMetadata } from '@/hooks/useNFTMetadata'
import { formatEther } from '@/lib/web3-utils'
import { 
    useAccount, 
    useReadContract, 
    useWriteContract, 
    useWaitForTransactionReceipt 
} from 'wagmi'
import { useRouter } from 'next/navigation'

import marketplaceAbi from '@/lib/marketplaceAbi.json'
import nftAbi from '@/lib/nftAbi.json'
import { marketplaceContractAddress, nftContractAddress } from '@/lib/constants'
import { parseUnits } from 'viem'

interface NFTCardProps {
    tokenId: bigint
    price?: bigint
    seller?: string
    isListed?: boolean
}

export function NFTCard({ tokenId, price, seller, isListed }: NFTCardProps) {
    const router = useRouter()
    const { data: metadata, isLoading } = useNFTMetadata(tokenId)
    const { address } = useAccount()

    const { writeContract, data: hash, isPending } = useWriteContract()
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

    const [isListing, setIsListing] = useState(false)
    const [listPrice, setListPrice] = useState('')

    const isOwner = seller?.toLowerCase() === address?.toLowerCase()

    const { data: nftApproved } = useReadContract({
        address: nftContractAddress as `0x${string}`,
        abi: nftAbi,
        functionName: 'getApproved',
        args: [tokenId],
        query: { enabled: !!address },
    })

    const alreadyApproved =
        typeof nftApproved === 'string' &&
        nftApproved.toLowerCase() === marketplaceContractAddress.toLowerCase()

    const handleApproveNFT = () => {
        writeContract({
            address: nftContractAddress as `0x${string}`,
            abi: nftAbi,
            functionName: 'approve',
            args: [marketplaceContractAddress, tokenId],
        })
    }

    const handleListAction = () => {
        if (!listPrice) return
        const priceWei = parseUnits(listPrice, 18)

        writeContract({
            address: marketplaceContractAddress as `0x${string}`,
            abi: marketplaceAbi,
            functionName: 'listItem',
            args: [tokenId, priceWei],
        })
    }

    const handleBuy = () => {
        if (!price) return

        writeContract({
            address: marketplaceContractAddress as `0x${string}`,
            abi: marketplaceAbi,
            functionName: 'buyItem',
            args: [tokenId],
        })
    }

    const handleCancel = () => {
        writeContract({
            address: marketplaceContractAddress as `0x${string}`,
            abi: marketplaceAbi,
            functionName: 'cancelListing',
            args: [tokenId],
        })
    }

    if (isSuccess) {
        setTimeout(() => {
            router.refresh()
        }, 1200)
    }

    if (isLoading) {
        return (
            <div className="border rounded-xl p-4 h-80 animate-pulse bg-white/10 backdrop-blur-md"></div>
        )
    }

    return (
        <div className="
            border border-white/20 dark:border-white/10 
            rounded-xl overflow-hidden shadow-lg 
            bg-white/10 dark:bg-black/20 backdrop-blur-md
            hover:shadow-cyan-500/20 hover:border-cyan-400/40 
            transition-all
        ">
            {/* 이미지 */}
            <div className="aspect-square bg-gray-200 dark:bg-gray-800">
                {metadata?.image ? (
                    <img src={metadata.image} alt="" className="object-cover w-full h-full" />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        No Image
                    </div>
                )}
            </div>

            <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                    {metadata?.name || `NFT #${tokenId}`}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    ID: {tokenId.toString()}
                </p>

                {/* 가격 */}
                {isListed && price && (
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-sm text-gray-500">Price</span>
                        <span className="font-bold text-lg bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text">
                            {formatEther(price)} MTK
                        </span>
                    </div>
                )}

                <div className="space-y-2">

                    {/* BUY */}
                    {isListed && !isOwner && (
                        <button
                            onClick={handleBuy}
                            disabled={isPending || isConfirming}
                            className="
                                w-full py-2 rounded-lg text-white font-semibold
                                bg-gradient-to-r from-cyan-500 to-blue-600 
                                hover:shadow-blue-500/40 hover:scale-105 
                                transition-all disabled:opacity-50
                            "
                        >
                            {isPending || isConfirming ? 'Processing…' : 'Buy Now'}
                        </button>
                    )}

                    {/* CANCEL */}
                    {isListed && isOwner && (
                        <button
                            onClick={handleCancel}
                            disabled={isPending || isConfirming}
                            className="
                                w-full py-2 border border-red-400 text-red-400 rounded-lg
                                hover:bg-red-500/10 transition-all disabled:opacity-50
                            "
                        >
                            {isPending || isConfirming ? 'Processing…' : 'Cancel Listing'}
                        </button>
                    )}

                    {/* LIST NFT */}
                    {!isListed && isOwner && (
                        <div className="space-y-2">
                            {!isListing ? (
                                <button
                                    onClick={() => setIsListing(true)}
                                    className="
                                        w-full py-2 rounded-lg text-white font-semibold
                                        bg-gradient-to-r from-cyan-500 to-blue-600 
                                        hover:shadow-blue-500/40 hover:scale-105 transition-all
                                    "
                                >
                                    List for Sale
                                </button>
                            ) : (
                                <div className="space-y-3">

                                    {/* APPROVE NFT */}
                                    {!alreadyApproved && (
                                        <button
                                            onClick={handleApproveNFT}
                                            disabled={isPending}
                                            className="
                                                w-full py-2 rounded-lg 
                                                bg-gray-300 dark:bg-gray-700 
                                                text-gray-900 dark:text-gray-100
                                            "
                                        >
                                            Approve NFT
                                        </button>
                                    )}

                                    {/* PRICE INPUT */}
                                    <input
                                        type="number"
                                        placeholder="Price in MTK"
                                        value={listPrice}
                                        onChange={(e) => setListPrice(e.target.value)}
                                        className="
                                            w-full px-3 py-2 border rounded-lg 
                                            dark:bg-gray-800 dark:border-gray-600
                                        "
                                    />

                                    {/* LIST BUTTON */}
                                    <button
                                        onClick={handleListAction}
                                        disabled={isPending || !alreadyApproved}
                                        className="
                                            w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 
                                            text-white rounded-lg font-semibold
                                            hover:scale-105 hover:shadow-blue-500/40 
                                            transition-all disabled:opacity-40
                                        "
                                    >
                                        List
                                    </button>

                                    <button
                                        onClick={() => setIsListing(false)}
                                        className="w-full text-xs text-gray-500 dark:text-gray-400"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {isSuccess && (
                        <p className="text-center text-green-500 text-sm mt-2">
                            Transaction Successful! Refreshing…
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}
