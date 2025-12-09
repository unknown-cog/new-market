'use client'

import { useState, useEffect } from 'react'
import { useUserNFTs } from '@/hooks/useUserNFTs'
import { maxUint256 } from 'viem'
import { NFTCard } from '@/components/ui/NFTCard'
import {
    useAccount,
    useReadContract,
    useWriteContract,
    useWaitForTransactionReceipt
} from 'wagmi'
import { tokenContractAddress, marketplaceContractAddress } from '@/lib/constants'
import tokenAbi from '@/lib/tokenAbi.json'
import { formatUnits } from 'viem'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)

    useEffect(() => setMounted(true), [])

    const { address, isConnected } = useAccount()
    const { data: nfts, isLoading: isNftsLoading } = useUserNFTs()

    const { data: tokenBalance } = useReadContract({
        address: tokenContractAddress,
        abi: tokenAbi,
        functionName: 'balanceOf',
        args: address ? [address] : undefined,
        query: { enabled: !!address }
    })

    const { data: decimals } = useReadContract({
        address: tokenContractAddress,
        abi: tokenAbi,
        functionName: 'decimals',
        query: { enabled: mounted }
    })

    const { data: symbolRaw } = useReadContract({
        address: tokenContractAddress,
        abi: tokenAbi,
        functionName: 'symbol',
        query: { enabled: mounted }
    })

    const symbol = typeof symbolRaw === 'string' ? symbolRaw : ''

    // Claim
    const { data: hasClaimed } = useReadContract({
        address: tokenContractAddress,
        abi: tokenAbi,
        functionName: 'claimed',
        args: address ? [address] : undefined,
        query: { enabled: !!address }
    })

    const {
        writeContract: writeClaim,
        data: claimHash,
        isPending: isClaiming
    } = useWriteContract()

    const handleClaim = () =>
        writeClaim({
            address: tokenContractAddress,
            abi: tokenAbi,
            functionName: 'claim'
        })

    const { isSuccess: isClaimSuccess } = useWaitForTransactionReceipt({
        hash: claimHash
    })

    useEffect(() => {
        if (isClaimSuccess) {
            setTimeout(() => router.refresh(), 800)
        }
    }, [isClaimSuccess])

    const { data: allowanceRaw } = useReadContract({
    address: tokenContractAddress,
    abi: tokenAbi,
    functionName: 'allowance',
    args: address ? [address, marketplaceContractAddress] : undefined,
    query: { enabled: !!address }
})

const allowance = typeof allowanceRaw === 'bigint' ? allowanceRaw : 0n

const {
    writeContract: writeApprove,
    isPending: isApproving
} = useWriteContract()



const handleApprove = () =>
    writeApprove({
        address: tokenContractAddress,
        abi: tokenAbi,
        functionName: 'approve',
        args: [marketplaceContractAddress, maxUint256],
    })

    // Mounted 보호
    if (!mounted) {
        return (
            <div className="container mx-auto py-20 text-center">
                <h1 className="text-2xl font-bold">Loading…</h1>
            </div>
        )
    }

    if (!isConnected) {
        return (
            <div className="container mx-auto py-20 text-center">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text">
                    Please connect your wallet
                </h1>
            </div>
        )
    }

    const formattedTokenBalance =
        typeof tokenBalance === 'bigint' && typeof decimals === 'number'
            ? formatUnits(tokenBalance, decimals)
            : '0'

    return (
        <div className="container mx-auto py-12">

            {/* PAGE TITLE */}
            <h1 className="text-4xl font-extrabold mb-6 bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text">
                My Profile
            </h1>

            {/* INFO BOX */}
            <div className="
                p-6 rounded-xl mb-10
                bg-white/10 dark:bg-black/20 border border-white/20
                backdrop-blur-md shadow-md
            ">
                <p className="text-gray-700 dark:text-gray-300 mb-1">
                    <span className="font-semibold">Address:</span> {address}
                </p>

                <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">Token Balance:</span>{' '}
                    {formattedTokenBalance} {symbol}
                </p>

                {/* CLAIM */}
                <div className="mt-4">
                    {hasClaimed ? (
                        <p className="text-green-500 font-semibold">
                            ✔ You already claimed MTK
                        </p>
                    ) : (
                        <button
                            onClick={handleClaim}
                            disabled={isClaiming}
                            className="
                                px-5 py-2 mt-2 rounded-lg text-white font-semibold
                                bg-gradient-to-r from-cyan-500 to-blue-600
                                hover:shadow-blue-500/40 hover:scale-105 transition-all
                                disabled:opacity-40
                            "
                        >
                            {isClaiming ? 'Claiming…' : 'Claim Free MTK'}
                        </button>
                    )}
                </div>

                {/* APPROVE */}
                <div className="mt-4">
                    {allowance > 0n ? (
                        <p className="text-green-500 font-semibold">
                            ✔ MTK Approved
                        </p>
                    ) : (
                        <button
                            onClick={handleApprove}
                            disabled={isApproving}
                            className="
                                px-5 py-2 mt-2 rounded-lg text-white font-semibold
                                bg-gradient-to-r from-blue-600 to-cyan-500
                                hover:scale-105 hover:shadow-cyan-500/40 transition-all
                                disabled:opacity-40
                            "
                        >
                            {isApproving ? 'Approving…' : 'Approve MTK'}
                        </button>
                    )}
                </div>
            </div>

            {/* NFT LIST */}
            <h2 className="text-3xl font-semibold mb-6 bg-gradient-to-r from-blue-400 to-cyan-500 text-transparent bg-clip-text">
                My NFTs
            </h2>

            {isNftsLoading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500" />
                </div>
            ) : nfts && nfts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-7">
                    {nfts.map((tokenId) => (
                        <NFTCard
                            key={tokenId.toString()}
                            tokenId={tokenId}
                            seller={address}
                            isListed={false}
                        />
                    ))}
                </div>
            ) : (
                <div className="
                    text-center py-20 text-gray-400 
                    bg-white/10 dark:bg-black/20 
                    border border-white/20 rounded-xl backdrop-blur-md
                ">
                    You don't own any NFTs yet.
                </div>
            )}
        </div>
    )
}
