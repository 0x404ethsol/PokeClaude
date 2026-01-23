import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BattleEvent } from '@/store/skillStore';

interface BattleLogProps {
  events: BattleEvent[];
}

const getEventStyles = (type: BattleEvent['type']) => {
  switch (type) {
    case 'skill':
      return 'text-primary border-l-primary';
    case 'success':
      return 'text-success border-l-success';
    case 'error':
      return 'text-destructive border-l-destructive';
    case 'info':
    default:
      return 'text-muted-foreground border-l-muted-foreground';
  }
};

const getEventPrefix = (type: BattleEvent['type']) => {
  switch (type) {
    case 'skill':
      return '⚡';
    case 'success':
      return '✓';
    case 'error':
      return '✗';
    case 'info':
    default:
      return '▸';
  }
};

export const BattleLog = ({ events }: BattleLogProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  return (
    <div className="panel h-full flex flex-col">
      <div className="panel-inner flex flex-col h-full">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs text-muted-foreground">BATTLE LOG</h3>
          <span className="text-[10px] text-primary animate-pulse">
            {events.length > 0 ? '● LIVE' : '○ IDLE'}
          </span>
        </div>
        
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-2 font-mono"
          style={{ maxHeight: '400px' }}
        >
          <AnimatePresence mode="popLayout">
            {events.length === 0 ? (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[10px] text-muted-foreground italic"
              >
                Waiting for battle to begin...
              </motion.p>
            ) : (
              events.map((event) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className={`log-entry text-[10px] border-l-2 pl-2 py-1 ${getEventStyles(event.type)}`}
                >
                  <span className="text-muted-foreground mr-2">
                    [{formatTime(event.timestamp)}]
                  </span>
                  <span className="mr-1">{getEventPrefix(event.type)}</span>
                  <span>{event.message}</span>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
