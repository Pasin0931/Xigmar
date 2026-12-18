"use client"

import { useRef, useState } from "react"
import type { ReactNode } from "react"
import { Check, Copy } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkBreaks from "remark-breaks"
import remarkGfm from "remark-gfm"

import { Button } from "@/components/ui/button"

// Tailwind removes the default look of headings, lists, etc. so we add it back here
const STYLES = [
    "flex flex-col gap-3 text-sm break-words text-muted-foreground",
    "[&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold [&_:is(h1,h2,h3,h4,h5,h6)]:text-foreground [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base",
    "[&_strong]:text-foreground [&_a]:text-[#22C55E] [&_a]:underline",
    "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_.contains-task-list]:list-none [&_.contains-task-list]:pl-0",
    "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3",
    "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:pr-10 [&_pre_code]:p-0",
    "[&_table]:block [&_table]:overflow-x-auto [&_:is(th,td)]:border [&_:is(th,td)]:border-border [&_:is(th,td)]:px-2 [&_:is(th,td)]:py-1",
].join(" ")

// Code block with a copy button
function CodeBlock({ children }: { children?: ReactNode }) {
    const pre_ref = useRef<HTMLPreElement>(null)
    const [copied, setCopied] = useState(false)

    const handle_copy = async () => {
        const pre = pre_ref.current
        if (!pre) return

        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText((pre.textContent ?? "").trimEnd())
            } else {
                // Browsers block navigator.clipboard on http (except localhost), so select and copy instead
                const selection = window.getSelection()
                selection?.selectAllChildren(pre)
                const success = document.execCommand("copy")
                selection?.removeAllRanges()
                if (!success) throw new Error("Copy failed")
            }
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
        } catch (error) {
            console.error(error)
            alert("Error while copying code !")
        }
    }

    return (
        <div className="relative">
            <pre ref={pre_ref}>{children}</pre>
            <Button
                variant="ghost"
                size="icon-xs"
                className="absolute top-2 right-2"
                aria-label={copied ? "Copied" : "Copy code"}
                onClick={handle_copy}
            >
                {copied ? <Check aria-hidden className="text-[#22C55E]" /> : <Copy aria-hidden />}
            </Button>
        </div>
    )
}

export default function Markdown({ text }: { text: string }) {
    return (
        <div className={STYLES}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkBreaks]}
                components={{
                    // Open links in a new tab
                    a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
                    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
                }}
            >
                {text}
            </ReactMarkdown>
        </div>
    )
}
