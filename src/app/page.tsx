"use client"
import React, { useEffect, useState } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import dynamic from "next/dynamic";
const MonacoEditor = dynamic(
  () => import("react-monaco-editor").then((mod) => mod.default),
  { ssr: false }
);


import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { ChevronDown, Play, RotateCcw, Save, Settings2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button";
export default function Home() {
  const [selectedlang, setSelectedlang] = useState("python")
  const [fontsize, setFontSize] = useState(16)
  const languages = ["python", "Java", "C++", "C"]
  const [code, setCode] = useState(`print("Become the programmer you're meant to be!")`)
  const [stdin, setStdin] = useState("")
  const [output, setOutput] = useState("")
  const [isRunning, setRunning] = useState(false)
  async function runCode() {
    if (!selectedlang) {
      setOutput("Please select a language.")
      return
    }
    setRunning(true)
    setOutput("Running....")
    try {
      const res = await fetch("https://compiler-backend-1inw.onrender.com/runcode", { // Ensure Express.js backend URL
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code, stdin, language: selectedlang
        })
      })
      const data = await res.json()
      if (data.run?.output) setOutput(data.run.output.trim())
      else if (data.run?.stderr) setOutput(data.run.stderr.trim())
      else setOutput(JSON.stringify(data, null, 2))
    } catch (error: unknown) {
     
      
      
    }
    setRunning(false)
  }
  function resetCode() {
    setCode("")
    setStdin("")
    setOutput("")
  }
 useEffect(() => {
    if (typeof window !== "undefined" && selectedlang) {
      const savedCode = localStorage.getItem(`code_${selectedlang}`);
      if (savedCode) setCode(savedCode);
    }
  }, [selectedlang]);

  // Save last code per language in localStorage whenever code changes
  useEffect(() => {
    if (typeof window !== "undefined" && selectedlang) {
      localStorage.setItem(`code_${selectedlang}`, code);
    }
  }, [code, selectedlang]);
  return (
    <div className="flex flex-col justify-center items-center  w-screen h-screen p-3 overflow-hidden">
      <ResizablePanelGroup
        direction="horizontal"
        className=" rounded-lg border-2 flex-col md:flex-row"
      >
        <ResizablePanel defaultSize={50} className="w-full">
          <div className="flex flex-col h-full items-center justify-between  p-0">

            <div className="flex gap-3  p-4 justify-end rounded w-full flex-wrap">
              <Button variant="outline" className="cursor-pointer" ><Save /></Button>
              <div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline"><Settings2 /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 p-2">
                    <DropdownMenuRadioGroup className="flex flex-col items-center m-1 gap-4">
                      <ModeToggle />
                      {/* Font size controls */}
                      <div className="flex flex-col items-center gap-4 mb-4">


                        <input
                          type="range"
                          min="8"
                          max="40"
                          value={fontsize}
                          onChange={(e) => setFontSize(Number(e.target.value))}
                          className="w-48 accent-blue-500"
                        />


                        <span className="text-sm">Font Size: {fontsize}px</span>
                      </div>

                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      {selectedlang || "Select..."} <ChevronDown />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-30">


                    <DropdownMenuRadioGroup value={selectedlang} onValueChange={setSelectedlang}>
                      {languages.map((lang) => (

                        <DropdownMenuRadioItem key={lang} value={lang}>
                          {lang}
                        </DropdownMenuRadioItem>
                      ))}

                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

            </div>
            {/* code palyground */}
            <MonacoEditor
              width="100%"
              height="100%"
              language={selectedlang.toLowerCase()}
              value={code}
              theme="vs-dark"

              options={{
                readOnly: false,
                fontSize: fontsize,
                lineNumbers: "on",
                fontFamily: "roboto",
                minimap: { enabled: true },
                wordWrap: "on",
                formatOnType: true,
                formatOnPaste: true,
                autoIndent: "full",
                tabSize: 4,
                insertSpaces: true,
                automaticLayout: true,
                renderWhitespace: "boundary",
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                folding: true
              }}
              // editorDidMount={(editor)=>{
              //   editor.addCommand(
              //     monaco.KeyMod.CtrlCmd | 191,
              //     ()=>{
              //       editor.getAction("editor.action.commentLine")?.run()
              //     }
              //   )
              // }}
              onChange={(val) => setCode(val || "")}
            />




            <div className="flex gap-3 bg-gray-700 p-4 justify-end rounded w-full flex-wrap">
              <button onClick={resetCode} className="border border-white text-white-600 bg-transparent text-white font-medium py-1 px-4 rounded flex items-center gap-2 cursor-pointer ">
                <RotateCcw />
                Reset Code</button>
              <button onClick={runCode} disabled={isRunning} className="border border-blue-600 bg-blue-600 hover:bg-none cursor-pointer  text-white font-medium py-1.5 px-4 rounded flex items-center gap-2">
                <Play />

                {isRunning ? "Running..." : "Run Code"}</button>
            </div>
          </div>
        </ResizablePanel>
        <ResizableHandle className="" />
        <ResizablePanel defaultSize={50} className="">
          <h1 className="font-semibold mt-5 ml-5">  INPUT</h1>
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={25}>
              <div className="flex h-full w-full p-3">
                <textarea
                  className="w-full h-full border p-2  rounded bg-[#1E1E1E] text-white"
                  placeholder="Enter input here (stdin)"
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      const currentLineEmpty = stdin.split("\n").pop()?.trim() === ""
                      if (currentLineEmpty) {

                        e.preventDefault()
                        runCode()
                      }
                    }
                  }}
                />
              </div>
            </ResizablePanel>
            <ResizableHandle />
            <h1 className="font-semibold mt-5 ml-5"> OUTPUT</h1>
            <ResizablePanel defaultSize={50}>
              <div className="flex h-full w-full p-3">

                <pre className="w-full h-full border p-2 rounded bg-[#1E1E1E] text-green-400 overflow-auto">
                  {output}
                </pre>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>



  );
}







