'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  useAccount,
  useConnect,
  useDisconnect,
  useBalance,
  useReadContract,
} from 'wagmi'
import { formatAddress } from '@/lib/web3-utils'
import { formatEther, formatUnits } from 'viem'
import { tokenContractAddress } from '@/lib/constants'
import tokenAbi from '@/lib/tokenAbi.json'

export function Header() {
  const { address, isConnected } = useAccount()
  const { connect, connectors } = useConnect()
  const { disconnect } = useDisconnect()

  const { data: ethBalance } = useBalance({ address })

  const { data: mtkBalance } = useReadContract({
    address: tokenContractAddress as `0x${string}`,
    abi: tokenAbi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  const handleConnect = () => {
    const connector = connectors[0]
    if (connector) connect({ connector })
  }

  const renderRight = () => {
    if (!ready) {
      return (
        <button
          onClick={handleConnect}
          className="
            px-6 py-2 rounded-xl text-white font-semibold
            bg-gradient-to-r from-cyan-500 to-blue-600
            hover:shadow-blue-500/40 hover:scale-105 transition-all
          "
        >
          Connect Wallet
        </button>
      )
    }

    if (isConnected) {
      return (
        <div className="flex items-center gap-6">

          {/* ETH BALANCE */}
          <div className="text-sm text-gray-700 dark:text-gray-200">
            <span className="font-medium text-cyan-500">
              {ethBalance ? Number(formatEther(ethBalance.value)).toFixed(4) : '0.0000'}
            </span>{' '}
            ETH
          </div>

          {/* MTK BALANCE */}
          <div className="text-sm text-gray-700 dark:text-gray-200">
            <span className="font-medium text-blue-500">
              {mtkBalance ? formatUnits(mtkBalance as bigint, 18) : '0'}
            </span>{' '}
            MTK
          </div>

          {/* ADDRESS */}
          <div className="
            px-4 py-2 rounded-full text-sm font-mono 
            bg-white/20 dark:bg-white/10 
            border border-white/30 backdrop-blur-md
          ">
            {formatAddress(address)}
          </div>

          {/* DISCONNECT */}
          <button
            onClick={() => disconnect()}
            className="
              px-4 py-2 text-sm font-medium
              text-red-400 hover:text-red-500 transition-colors
            "
          >
            Disconnect
          </button>
        </div>
      )
    }

    return (
      <button
        onClick={handleConnect}
        className="
          px-6 py-2 rounded-xl text-white font-semibold
          bg-gradient-to-r from-cyan-500 to-blue-600
          hover:shadow-blue-500/40 hover:scale-105 transition-all
        "
      >
        Connect Wallet
      </button>
    )
  }

  return (
    <header className="
      flex items-center justify-between p-4 
      border-b border-gray-200 dark:border-gray-800
      backdrop-blur-md bg-white/10 dark:bg-black/20
    ">
      <div className="flex items-center gap-8">

        {/* TITLE */}
        <Link
          href="/"
          className="
            text-2xl font-extrabold bg-gradient-to-r
            from-cyan-400 to-blue-500 text-transparent bg-clip-text
          "
        >
          NFT Market
        </Link>

        {/* NAV */}
        <nav className="flex gap-6 text-gray-700 dark:text-gray-300">
          <Link
            href="/"
            className="hover:text-transparent hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-500 hover:bg-clip-text transition-all"
          >
            Marketplace
          </Link>
          <Link
            href="/mint"
            className="hover:text-transparent hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-500 hover:bg-clip-text transition-all"
          >
            Mint NFT
          </Link>
          <Link
            href="/profile"
            className="hover:text-transparent hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-500 hover:bg-clip-text transition-all"
          >
            My NFTs
          </Link>
        </nav>
      </div>

      <div>{renderRight()}</div>
    </header>
  )
}
