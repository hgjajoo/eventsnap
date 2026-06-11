"use client";

import React, { useState, useRef, useEffect } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";

interface ThemedDatePickerProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
}

export default function ThemedDatePicker({ value, onChange, label }: ThemedDatePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [viewDate, setViewDate] = useState(value ? new Date(value) : new Date());
    const containerRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const handlePrevMonth = () => {
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
    };

    const handleDateSelect = (day: number) => {
        const selectedDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
        // Format as YYYY-MM-DD for consistency with native input expectations
        const formatted = selectedDate.toISOString().split("T")[0];
        onChange(formatted);
        setIsOpen(false);
    };

    const renderCalendar = () => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const days = daysInMonth(year, month);
        const firstDay = firstDayOfMonth(year, month);
        const today = new Date().toISOString().split("T")[0];
        const currentSelected = value;

        const calendarDays = [];
        // Empty cells for first week
        for (let i = 0; i < firstDay; i++) {
            calendarDays.push(<div key={`empty-${i}`} className="h-10 w-10" />);
        }

        // Days of month
        for (let day = 1; day <= days; day++) {
            const dateStr = new Date(year, month, day).toISOString().split("T")[0];
            const isToday = dateStr === today;
            const isSelected = dateStr === currentSelected;

            calendarDays.push(
                <button
                    key={day}
                    onClick={() => handleDateSelect(day)}
                    className={`h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all hover:scale-110 active:scale-95 ${
                        isSelected 
                            ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20" 
                            : isToday 
                                ? "bg-white/10 text-sky-400 border border-sky-400/20" 
                                : "hover:bg-white/10 text-white/80"
                    }`}
                >
                    {day}
                </button>
            );
        }

        return calendarDays;
    };

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    return (
        <div className="relative space-y-1.5" ref={containerRef}>
            {label && (
                <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-40 ml-1 text-white">
                    {label}
                </label>
            )}
            
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-white/[0.08] transition-all group group-focus-within:border-sky-500/50"
            >
                <span className={`text-[16px] font-bold ${value ? "text-white" : "text-white/20"}`}>
                    {value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'long' }) : "Select date..."}
                </span>
                <CalendarIcon size={18} className="text-white/30 group-hover:text-sky-500 transition-colors" />
            </div>

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 z-[60] bg-[#0a0a0b] border border-white/10 rounded-[28px] p-6 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.8)] animate-slide-up overflow-hidden ring-1 ring-white/5">
                    {/* Background glow */}
                    <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] bg-sky-500/[0.05] blur-[60px] rounded-full pointer-events-none" />
                    
                    <div className="relative z-10">
                        {/* Calendar Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex flex-col">
                                <span className="text-xl font-black text-white">{monthNames[viewDate.getMonth()]}</span>
                                <span className="text-[11px] font-black uppercase tracking-widest opacity-30 text-white">{viewDate.getFullYear()}</span>
                            </div>
                            <div className="flex gap-1">
                                <button onClick={handlePrevMonth} className="p-2.5 rounded-xl hover:bg-white/10 text-white/40 hover:text-white transition-all">
                                    <ChevronLeft size={18} />
                                </button>
                                <button onClick={handleNextMonth} className="p-2.5 rounded-xl hover:bg-white/10 text-white/40 hover:text-white transition-all">
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Weekday Labels */}
                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
                                <div key={d} className="h-10 w-10 flex items-center justify-center text-[10px] font-black uppercase tracking-tighter opacity-20 text-white">
                                    {d}
                                </div>
                            ))}
                        </div>

                        {/* Calendar Grid */}
                        <div className="grid grid-cols-7 gap-1">
                            {renderCalendar()}
                        </div>
                        
                        {/* Quick controls */}
                        <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                            <button 
                                onClick={() => {
                                    const today = new Date().toISOString().split("T")[0];
                                    onChange(today);
                                    setIsOpen(false);
                                }}
                                className="text-[11px] font-black uppercase tracking-widest text-sky-500 hover:text-sky-400 transition-colors"
                            >
                                Today
                            </button>
                            {value && (
                                <button 
                                    onClick={() => {
                                        onChange("");
                                        setIsOpen(false);
                                    }}
                                    className="text-[11px] font-black uppercase tracking-widest text-white/30 hover:text-white transition-colors"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
