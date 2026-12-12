"use client"

import { useState, useEffect } from "react"

import Sidebar from "@/components/items/sidebar"

export default function home() {
    return (
        <div className="flex flex-row items-center justify-center h-screen">
            <div className="flex-2">
                <Sidebar />
            </div>
            <div className="flex-11 flex flex-col items-center justify-center w-full">
                <h1 className="text-[#22C55E]">home of Xigmars</h1>
            </div>
        </div>
    )
}