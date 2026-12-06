import { motion } from 'motion/react';
import { portfolioConfig } from '../data/portfolioConfig';

interface FloatingWhatsAppProps {
  reducedMotion: boolean;
  onSoundClick: () => void;
}

export function FloatingWhatsApp({ reducedMotion, onSoundClick }: FloatingWhatsAppProps) {
  const { contact } = portfolioConfig;

  return (
    <motion.a
      href={contact.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onSoundClick}
      aria-label={`Chat on WhatsApp (${contact.whatsappDisplay})`}
      title={`WhatsApp · ${contact.whatsappDisplay}`}
      initial={reducedMotion ? undefined : { opacity: 0, scale: 0.85, y: 12 }}
      animate={
        reducedMotion
          ? { opacity: 1 }
          : {
              opacity: 1,
              scale: 1,
              y: [0, -5, 0],
            }
      }
      transition={
        reducedMotion
          ? { duration: 0.2 }
          : {
              opacity: { duration: 0.35, delay: 0.2 },
              scale: { duration: 0.35, delay: 0.2 },
              y: {
                duration: 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }
      }
      whileHover={reducedMotion ? undefined : { scale: 1.07 }}
      whileTap={reducedMotion ? undefined : { scale: 0.94 }}
      className="group fixed bottom-[4.75rem] right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
    >
      {/* Subtle Hover Label on Desktop */}
      <span className="hidden md:inline-flex items-center px-3 py-1.5 rounded-full bg-[var(--bg-surface)]/95 border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] shadow-md opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 whitespace-nowrap">
        WhatsApp
      </span>

      {/* Isolated 3D WhatsApp Icon */}
      <img
        src={contact.whatsappIconUrl}
        alt="WhatsApp"
        referrerPolicy="no-referrer"
        className="w-13 h-13 sm:w-14 sm:h-14 object-contain select-none drop-shadow-[0_10px_22px_rgba(0,0,0,0.22)] transition-transform duration-200"
      />
    </motion.a>
  );
}
