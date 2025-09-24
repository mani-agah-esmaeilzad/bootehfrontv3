// src/components/ui/chat-bubble.tsx

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Bot, User } from "lucide-react";

interface ChatBubbleProps {
  message: string;
  sender: 'user' | 'ai'; // It's better to use sender type than a boolean
  senderName?: string;
  timestamp?: Date;
  className?: string;
}

// ✅ This is a NAMED export, not a default export.
export const ChatBubble = ({
  message,
  sender,
  senderName,
  timestamp,
  className
}: ChatBubbleProps) => {
  const isUser = sender === 'user';
  const userAvatarUrl = "/user-character.png";
  const aiAvatarUrl = "/ai-character.png";

  return (
    <div className={cn(
      "flex gap-3 mb-6 animate-slide-in",
      isUser ? "flex-row-reverse" : "flex-row",
      className
    )}>
      {/* Avatar */}
      <Avatar className="w-10 h-10 shrink-0">
        <AvatarImage
          src={isUser ? userAvatarUrl : aiAvatarUrl}
          alt={isUser ? "User Avatar" : "AI Avatar"}
        />
        <AvatarFallback className={cn(
          isUser ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
        )}>
          {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
        </AvatarFallback>
      </Avatar>

      {/* Message Container */}
      <div className={cn(
        "flex flex-col max-w-[80%]",
        isUser ? "items-end" : "items-start"
      )}>
        {/* Sender Name */}
        {senderName && (
          <div className={cn(
            "text-xs font-medium mb-1 px-1",
            isUser ? "text-primary" : "text-accent"
          )}>
            {senderName}
          </div>
        )}

        {/* Message Bubble */}
        <div className={cn(
          "px-4 py-3 rounded-xl max-w-full break-words shadow-sm",
          isUser
            ? "bg-primary text-primary-foreground rounded-br-md"
            : "bg-card text-card-foreground border rounded-bl-md"
        )}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message}
          </p>
        </div>

        {/* Timestamp */}
        {timestamp && (
          <div className="text-xs text-muted-foreground mt-1 px-1">
            {timestamp.toLocaleTimeString('fa-IR', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        )}
      </div>
    </div>
  );
};
