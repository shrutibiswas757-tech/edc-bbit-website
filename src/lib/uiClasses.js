export const SECTION_SHELL =
  "relative py-4 md:py-[clamp(16px,1.8vw,24px)] after:content-[''] after:absolute after:inset-[auto_0_0_0] after:h-px after:bg-[linear-gradient(90deg,transparent,rgba(249,115,22,0.35),rgba(236,72,153,0.35),rgba(139,92,246,0.35),rgba(59,130,246,0.35),transparent)] after:pointer-events-none";

export const SECTION_CONTAINER =
  'w-[calc(100%-24px)] sm:w-[calc(100%-40px)] max-w-[1480px] mx-auto px-4 md:px-[clamp(14px,2vw,24px)] py-1 box-border min-w-0 rounded-[26px] border border-white/95 bg-[radial-gradient(ellipse_at_0%_0%,rgba(95,155,255,0.09),transparent_55%),radial-gradient(ellipse_at_100%_100%,rgba(212,125,226,0.08),transparent_54%),linear-gradient(145deg,rgba(255,255,255,0.86),rgba(246,248,255,0.76))] shadow-[0_24px_70px_rgba(56,68,139,0.1),inset_0_1px_0_rgba(255,255,255,0.98)]';

export const SECTION_HEADER =
  'relative text-center max-w-[760px] mx-auto mb-3 pb-3 section-header-underline';

export const SECTION_TAG =
  'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[0.8rem] font-bold uppercase tracking-[0.08em] text-white border border-white/70 bg-[linear-gradient(115deg,#2674d9,#6151d5_52%,#b54ab7)] shadow-[0_9px_24px_rgba(91,82,195,0.26)] mb-3 animate-[edc-tag-breathe_4.8s_ease-in-out_infinite]';

export const SECTION_TITLE =
  'font-display font-bold leading-[1.25] tracking-[-0.045em] text-[#17243b] text-[clamp(1.5rem,6vw,2.25rem)] md:text-[clamp(2rem,3.5vw,2.75rem)] mt-1 mb-1.5';

export const SECTION_DESC =
  'text-[max(16px,1em)] md:text-[1.08rem] text-[#64728a] mt-1 mb-2 leading-relaxed';

export const GLASS_CARD =
  'glass-sheen-card rounded-[22px] border border-white/95 bg-[radial-gradient(ellipse_at_100%_0%,rgba(111,149,255,0.12),transparent_46%),linear-gradient(145deg,rgba(255,255,255,0.96),rgba(247,248,255,0.88))] shadow-[0_18px_48px_rgba(68,73,146,0.14),inset_0_1px_0_rgba(255,255,255,0.99)] md:backdrop-blur-[4px] lg:backdrop-blur-[14px] transition-all duration-250 hover:border-[#6870d6]/48 hover:shadow-[0_25px_60px_rgba(74,77,157,0.2),inset_0_1px_0_#fff] hover:-translate-y-1';

export const BTN_BASE =
  'inline-flex items-center justify-center gap-2.5 min-h-[44px] rounded-full font-semibold text-[0.95rem] border-[1.5px] border-transparent cursor-pointer transition-all duration-250 text-center touch-manipulation no-underline';

export const BTN_PRIMARY = `${BTN_BASE} px-6 py-2.5 font-bold text-white bg-[linear-gradient(120deg,#f97316,#ec4899_60%,#8b5cf6)] shadow-[0_8px_22px_rgba(236,72,153,0.3)] hover:bg-[linear-gradient(120deg,#ea580c,#db2777_60%,#7c3aed)] hover:shadow-[0_12px_28px_rgba(236,72,153,0.42)] hover:-translate-y-0.5 hover:scale-[1.02]`;

export const BTN_SECONDARY = `${BTN_BASE} px-6 py-2.5 bg-[#f4f4f5] text-black border-[#e4e4e7] hover:bg-[#e4e4e7] hover:border-black hover:-translate-y-0.5`;

export const BTN_OUTLINE = `${BTN_BASE} px-6 py-2.5 bg-transparent text-black border-black hover:bg-[linear-gradient(120deg,#f97316,#8b5cf6)] hover:border-transparent hover:text-white hover:-translate-y-0.5`;

export const BTN_SM = '!px-4 !py-1.5 !text-[0.85rem]';

export const SOCIAL_ICON_BTN =
  'w-11 h-11 md:w-[34px] md:h-[34px] rounded-full bg-[#f4f4f5] border border-[#e4e4e7] inline-flex items-center justify-center text-black transition-all duration-200 hover:bg-[linear-gradient(135deg,#f97316,#ec4899,#8b5cf6)] hover:border-transparent hover:text-white hover:shadow-[0_6px_16px_rgba(236,72,153,0.3)] hover:-translate-y-0.5 touch-manipulation';

export const CARD_TOP_ACCENTS = [
  'border-t-[3px] !border-t-[#5281ec]',
  'border-t-[3px] !border-t-[#16a99e]',
  'border-t-[3px] !border-t-[#dc70aa]',
  'border-t-[3px] !border-t-[#e7a63c]',
];
