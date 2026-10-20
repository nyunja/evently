import React, { useState, useRef, useEffect } from 'react';
import { CalendarPlus, Download, ExternalLink } from 'lucide-react';
import { Event } from '../context/EventContext';
import { generateGoogleCalendarUrl, downloadIcsFile, parseEventDate } from '../utils/calendar';

interface AddToCalendarProps {
  event: Event;
  className?: string;
}

const AddToCalendar: React.FC<AddToCalendarProps> = ({ event, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const calendarAvailable = parseEventDate(event.date, event.time) !== null;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (calendarAvailable) setIsOpen(!isOpen);
        }}
        disabled={!calendarAvailable}
        title={calendarAvailable ? undefined : 'Calendar export is unavailable because this event has no valid date'}
        className="flex items-center space-x-2 text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium border border-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      >
        <CalendarPlus className="w-4 h-4" />
        <span>Add to Calendar</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-200">
          <a
            href={generateGoogleCalendarUrl(event) || '#'}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center space-x-3 px-4 py-2 hover:bg-gray-50 text-gray-700 transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium">Google Calendar</span>
          </a>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              downloadIcsFile(event);
              setIsOpen(false);
            }}
            className="w-full flex items-center space-x-3 px-4 py-2 hover:bg-gray-50 text-gray-700 transition-colors"
          >
            <Download className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium">Apple / Outlook</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default AddToCalendar;
