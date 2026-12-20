/**
 * Curated, human-written journaling prompts (no AI).
 */
export const REFLECTION_PROMPTS: string[] = [
  "What small moment today made you pause and smile?",
  "What is one thing weighing on your mind that you'd like to set down?",
  "Who helped you recently, even in a quiet way?",
  "What felt energizing this week, and what quietly drained you?",
  "Describe a memory from this time last year that still feels vivid.",
  "If tomorrow went calmly and well, what would it look like?",
  "What are three ordinary things you're grateful for right now?",
  "What is a lesson you learned the slow way?",
  "What conversation stayed with you today?",
  "What would you tell yourself a year ago if you could send one note?",
  "What boundary or habit deserves your patience right now?",
  "Write down something you want to remember about this season of life.",
  "What is a question you don't have the answer to yet?",
  "Describe a place where you always feel more like yourself.",
  "What gave you a sense of quiet progress today?",
  "What are you looking forward to next month?",
  "What distraction kept pulling your focus today, and why?",
  "Write a short thank-you note you never actually have to send.",
  "What song, book, or idea has been lingering in your thoughts?",
  "What does rest genuinely look like for you right now?",
];

export function getDailyPrompt(date = new Date()): string {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
  return REFLECTION_PROMPTS[dayOfYear % REFLECTION_PROMPTS.length];
}
