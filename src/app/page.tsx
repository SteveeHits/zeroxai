"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { summarizeAction } from "./actions";
import { Download, FileText, Sparkles, Upload } from "lucide-react";
import Header from "@/components/header";
import { Textarea } from "@/components/ui/textarea";

const DUMMY_CONTENT = `In the heart of Silicon Valley, a burgeoning startup named 'Innovatech' was on the brink of revolutionizing the renewable energy sector. Founded by a trio of visionary engineers, their flagship project was a novel solar panel technology that promised unprecedented efficiency. This technology, based on perovskite crystals, could be printed onto flexible substrates, making solar energy more accessible and versatile than ever before. The team had spent years in research and development, overcoming numerous scientific and financial hurdles. Their breakthrough came during a late-night lab session, where a slight modification in the chemical composition of the perovskite material resulted in a staggering 30% increase in energy conversion. This was the moment they had been striving for, a discovery that could potentially reshape global energy consumption patterns.

As Innovatech prepared to move from prototype to production, they faced a new set of challenges. Scaling up the manufacturing process while maintaining the high quality and efficiency of their panels was a complex puzzle. They needed to secure significant funding, build a state-of-the-art production facility, and navigate the intricate web of international patents and regulations. The founders pitched their vision to venture capitalists, showcasing their working prototype and the robust data backing their claims. Their passion and the sheer potential of their technology were palpable. One investor, a seasoned veteran of the tech industry, saw the parallels between Innovatech's journey and the early days of the semiconductor industry. He recognized the disruptive power of their innovation and decided to lead a substantial funding round.

With the necessary capital secured, Innovatech began its expansion. They hired top talent, from materials scientists to manufacturing experts, and started constructing their automated production line. The company's culture was one of relentless innovation and collaboration. Every employee was empowered to contribute ideas, and the lines between departments were blurred, fostering a dynamic and creative environment. The first batch of their flexible solar panels rolled off the production line six months later, meeting all performance expectations. They were lightweight, durable, and significantly cheaper to produce than traditional silicon-based panels. The initial market response was overwhelmingly positive. Orders poured in from various sectors, including portable electronics, remote infrastructure projects, and even the fashion industry, which sought to integrate solar-capturing fabrics into clothing. Innovatech was no longer just a startup; it was a beacon of sustainable technology, proving that with ingenuity and perseverance, a small team could indeed make a world-changing impact.`;

export default function Home() {
  const [documentContent, setDocumentContent] = useState<string>("");
  const [summary, setSummary] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      setFileName(file.name);
      setSummary("");
      setDocumentContent("");

      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (file.type === 'text/plain') {
          setDocumentContent(text);
        } else if (file.type === 'application/pdf' || file.name.endsWith('.docx') || file.type.startsWith('application/vnd.openxmlformats-officedocument')) {
          setDocumentContent(`[Simulated content extraction for ${file.name}]\n\n${DUMMY_CONTENT}`);
        } else {
           toast({
            variant: "destructive",
            title: "Unsupported File Type",
            description: `File type "${file.type}" is not supported. Please upload a TXT, PDF, or DOCX file.`,
          });
          setFileName(null);
        }
        setIsLoading(false);
      };
      reader.onerror = () => {
        toast({
          variant: "destructive",
          title: "File Read Error",
          description: "There was an error reading the file.",
        });
        setIsLoading(false);
        setFileName(null);
      }
      reader.readAsText(file);
    }
  };

  const handleSummarize = async () => {
    if (!documentContent) {
      toast({
        variant: "destructive",
        title: "No Content",
        description: "Please upload a document to summarize.",
      });
      return;
    }

    setIsLoading(true);
    setSummary("");

    try {
      const result = await summarizeAction({ documentContent });
      if (result.summary) {
        setSummary(result.summary);
      } else {
        throw new Error("Summary generation failed.");
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Summarization Error",
        description: "An error occurred while generating the summary. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (!summary) return;

    const blob = new Blob([summary], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `summary_${fileName?.split('.')[0] || 'document'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Exported Successfully",
      description: "Your summary has been downloaded.",
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Document Panel */}
          <Card className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-primary-foreground/50" />
                <CardTitle>Original Document</CardTitle>
              </div>
              <CardDescription>Upload your document and view its content here.</CardDescription>
              <div className="pt-2">
                <label htmlFor="file-upload" className="sr-only">Upload file</label>
                <Input id="file-upload" type="file" accept=".pdf,.docx,.txt" onChange={handleFileChange} className="cursor-pointer" />
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                {isLoading && !documentContent ? <Skeleton className="h-full w-full" /> : 
                <Textarea 
                  value={documentContent || "Upload a document to see its content here."} 
                  readOnly 
                  className="h-full w-full resize-none border-none focus-visible:ring-0"
                  placeholder="Your document's content will appear here..."
                />}
              </ScrollArea>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSummarize} disabled={isLoading || !documentContent} className="w-full">
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading && !summary ? "Summarizing..." : "Summarize"}
              </Button>
            </CardFooter>
          </Card>

          {/* Summary Panel */}
          <Card className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                 <Sparkles className="h-6 w-6 text-primary-foreground/50" />
                <CardTitle>AI Summary</CardTitle>
              </div>
              <CardDescription>The AI-generated summary of your document will appear below.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                {isLoading && !summary ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[75%]" />
                  </div>
                ) : (
                  <Textarea 
                    value={summary || "The summary will be generated here."} 
                    readOnly 
                    className="h-full w-full resize-none border-none focus-visible:ring-0"
                    placeholder="Your summary will appear here..."
                  />
                )}
              </ScrollArea>
            </CardContent>
            <CardFooter>
              <Button onClick={handleExport} disabled={!summary || isLoading} variant="secondary" className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Export Summary
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
