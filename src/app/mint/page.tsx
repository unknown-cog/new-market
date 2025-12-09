'use client'

import { useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { nftContractAddress } from '@/lib/constants'
import nftAbi from '@/lib/nftAbi.json'
import { uploadFileToIPFS, uploadMetadataToIPFS } from '@/lib/ipfs'
import Image from 'next/image'

export default function MintPage() {
    const { address } = useAccount()
    const { writeContract, data: hash, isPending } = useWriteContract()
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [isUploading, setIsUploading] = useState(false)

    const handleFile = (e: any) => {
        const f = e.target.files?.[0]
        if (f) {
            setFile(f)
            setPreview(URL.createObjectURL(f))
        }
    }

    const handleMint = async () => {
        if (!address) return alert("지갑을 연결해주세요.")
        if (!file || !name) return alert('이미지와 이름은 필수입니다.')

        setIsUploading(true)

        const imageCid = await uploadFileToIPFS(file)
        const imageURL = `ipfs://${imageCid}`

        const metadata = {
            name,
            description,
            image: imageURL,
        }

        const metadataCid = await uploadMetadataToIPFS(metadata)
        const tokenURI = `ipfs://${metadataCid}`

        setIsUploading(false)

        writeContract({
            address: nftContractAddress,
            abi: nftAbi,
            functionName: 'mint',
            args: [tokenURI],
        })
    }

    return (
        <div className="max-w-xl mx-auto py-12">

            {/* 제목 */}
            <h1
                className="
                    text-4xl font-extrabold mb-8 text-center
                    bg-gradient-to-r from-cyan-400 to-blue-500 
                    text-transparent bg-clip-text
                "
            >
                Mint New NFT
            </h1>

            <div
                className="
                    p-6 rounded-xl 
                    bg-white/10 dark:bg-black/20 
                    backdrop-blur-md border border-white/20 
                    shadow-lg
                "
            >
                <div className="space-y-6">

                    {/* 파일 선택 버튼 */}
                    <div className="flex flex-col items-center gap-3">
                        <label className="font-medium text-gray-700 dark:text-gray-300">
                            Upload Image
                        </label>

                        {/* 숨겨진 파일 input */}
                        <input
                            id="fileInput"
                            type="file"
                            accept="image/*"
                            onChange={handleFile}
                            className="hidden"
                        />

                        {/* 버튼 UI */}
                        <button
                            onClick={() => document.getElementById('fileInput')?.click()}
                            className="
                                px-5 py-2 rounded-lg text-white font-semibold
                                bg-gradient-to-r from-cyan-500 to-blue-600
                                hover:scale-105 hover:shadow-blue-500/40
                                transition-all
                            "
                        >
                            Select Image
                        </button>

                        {/* 파일 업로드 되었을 때 파일명 표시 */}
                        {file && (
                            <p className="text-sm text-gray-400">
                                Selected: {file.name}
                            </p>
                        )}
                    </div>

                    {/* 이미지 미리보기 */}
                    {preview && (
                        <div className="flex justify-center">
                            <Image
                                src={preview}
                                alt="preview"
                                width={400}
                                height={400}
                                className="rounded-lg border border-white/20 shadow-md"
                            />
                        </div>
                    )}

                    {/* 제목 입력 */}
                    <input
                        type="text"
                        placeholder="NFT Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="
                            w-full p-3 border rounded-lg
                            bg-white/60 dark:bg-gray-800
                            border-gray-300 dark:border-gray-600
                            focus:ring-2 focus:ring-blue-400
                        "
                    />

                    {/* 설명 입력 */}
                    <textarea
                        placeholder="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="
                            w-full p-3 border rounded-lg
                            bg-white/60 dark:bg-gray-800
                            border-gray-300 dark:border-gray-600
                            focus:ring-2 focus:ring-blue-400
                            h-28
                        "
                    />

                    {/* Mint 버튼 */}
                    <button
                        onClick={handleMint}
                        disabled={isPending || isConfirming || isUploading}
                        className="
                            w-full py-3 rounded-lg text-white font-semibold
                            bg-gradient-to-r from-cyan-500 to-blue-600 
                            hover:scale-105 hover:shadow-blue-500/40 
                            transition-all disabled:opacity-40
                        "
                    >
                        {isUploading
                            ? 'Uploading to IPFS...'
                            : isPending || isConfirming
                            ? 'Minting...'
                            : 'Mint NFT'}
                    </button>

                    {isSuccess && (
                        <div className="text-center mt-4 text-green-400 font-semibold">
                            🎉 NFT Mint 성공!
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
