import {WifiOff} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{y: -48, opacity: 0}}
          animate={{y: 0, opacity: 1}}
          exit={{y: -48, opacity: 0}}
          transition={{duration: 0.2}}
          role="status"
          aria-live="polite"
          className="fixed top-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Sin conexión · modo offline activo</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
