// src/pages/AssessmentChat.tsx

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChatBubble } from "@/components/ui/chat-bubble"; // ✅ CORRECTED: Named import
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ArrowUp, Mic, ArrowLeft, LoaderCircle, Clock } from "lucide-react";
import { assessmentService } from "@/services/apiService"; // Corrected named import
import { toast } from "sonner";

interface Message {
  id: number;
  sender: "user" | "ai";
  senderName: string;
  text: string;
}

export default function AssessmentChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { id: assessmentId } = useParams();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { sessionId, initialMessage, settings } = location.state || {};

  useEffect(() => {
    if (!sessionId || !initialMessage) {
      toast.error("جلسه ارزیابی نامعتبر است. در حال بازگشت به داشبورد...");
      setTimeout(() => navigate("/dashboard"), 2000);
      return;
    }

    setMessages([
      {
        id: 1,
        sender: "ai",
        senderName: "مشاور",
        text: initialMessage,
      },
    ]);

    if (settings?.has_timer && settings?.timer_duration) {
        setTimer(settings.timer_duration * 60);
    }

  }, [sessionId, initialMessage, settings, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (timer === null || timer <= 0) {
        if(timer === 0) {
            toast.error("زمان شما به پایان رسید! ارزیابی متوقف شد.");
            setIsComplete(true);
        }
        return;
    };

    const intervalId = setInterval(() => {
      setTimer((prevTimer) => (prevTimer ? prevTimer - 1 : 0));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timer]);

  const handleSendMessage = async () => {
    if (input.trim() === "" || isLoading || isComplete) return;
  
    const newUserMessage: Message = {
      id: Date.now(),
      sender: "user",
      senderName: "شما",
      text: input,
    };
  
    setMessages((prev) => [...prev, newUserMessage]);
    setInput("");
    setIsLoading(true);
  
    try {
      const response = await assessmentService.sendMessage(
        parseInt(assessmentId!),
        sessionId,
        input
      );
  
      if (response.success) {
        const aiResponses: Message[] = response.data.responses.map((res: any, index: number) => ({
          id: Date.now() + index + 1,
          sender: "ai",
          senderName: res.senderName,
          text: res.text,
        }));
  
        setMessages((prev) => [...prev, ...aiResponses]);
  
        if (response.data.isComplete) {
          setIsComplete(true);
          toast.info("ارزیابی به پایان رسید. در حال انتقال به مرحله بعد...");
          setTimeout(() => {
            navigate(`/supplementary/${assessmentId}`);
          }, 3000);
        }
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      toast.error((error as Error).message || "خطا در ارسال پیام");
      setMessages(prev => prev.slice(0, -1)); // Remove the user message on error
      setInput(newUserMessage.text);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 font-vazir">
      <header className="flex items-center justify-between p-4 border-b bg-white dark:bg-gray-800">
        <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div className="text-center">
            <h1 className="text-lg font-semibold">اتاق مصاحبه</h1>
            {timer !== null && (
                 <div className="flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">
                    <Clock className="h-4 w-4 ml-1" />
                    <span>{formatTime(timer)}</span>
                 </div>
            )}
        </div>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="space-y-6">
          {messages.map((msg) => (
            <ChatBubble
              key={msg.id}
              sender={msg.sender}
              senderName={msg.senderName}
              message={msg.text}
            />
          ))}
          {isLoading && (
            <div className="flex justify-start">
                 <LoaderCircle className="h-6 w-6 animate-spin text-gray-500" />
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-4 bg-white border-t dark:bg-gray-800">
        <div className="relative">
          <Textarea
            placeholder={isComplete ? "ارزیابی به پایان رسیده است." : "پاسخ خود را اینجا بنویسید..."}
            className="w-full pr-20 pl-4 py-2 resize-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                }
            }}
            disabled={isLoading || isComplete}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <Button variant="ghost" size="icon" disabled>
              <Mic className="h-5 w-5" />
            </Button>
            <Button size="icon" onClick={handleSendMessage} disabled={isLoading || input.trim() === "" || isComplete}>
                {isLoading ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <ArrowUp className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
