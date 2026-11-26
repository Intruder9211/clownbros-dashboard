"use client";

import React, { useState, KeyboardEvent } from "react";
import { X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  label?: string;
  helperText?: string;
  className?: string;
}

export function TagInput({
  tags = [],
  onChange,
  placeholder = "Type and press Enter...",
  label,
  helperText,
  className,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && inputValue === "" && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const addTag = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
      setInputValue("");
    }
  };

  const removeTag = (indexToRemove: number) => {
    onChange(tags.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-[#6B6A65]">
          {label}
        </label>
      )}
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.15] focus-within:border-[#F15A3B] focus-within:ring-2 focus-within:ring-[#F15A3B]/15 min-h-[48px] transition-all">
        {tags.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAE9E4] border border-[#171817]/[0.13] text-xs font-mono font-medium text-[#171817]"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(index)}
              className="text-[#6B6A65] hover:text-[#F15A3B] focus:outline-none transition-colors p-0.5 rounded-full"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <div className="flex-1 min-w-[150px] flex items-center gap-1.5">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={addTag}
            placeholder={tags.length === 0 ? placeholder : "Add another tag..."}
            className="w-full bg-transparent border-none text-sm text-[#171817] placeholder:text-[#6B6A65] focus:ring-0 focus:outline-none px-1 py-1"
          />
          {inputValue.trim() && (
            <button
              type="button"
              onClick={addTag}
              className="px-3 py-1 rounded-full bg-[#171817] hover:bg-[#F15A3B] text-[#F2EFE7] font-medium text-xs font-mono flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
      {helperText && <p className="text-[11px] font-mono text-[#6B6A65]">{helperText}</p>}
    </div>
  );
}
