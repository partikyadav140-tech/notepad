export interface NoteTemplate {
  id: string;
  name: string;
  description: string;
  defaultTitle: string;
  tags: string[];
  mood?: string;
  contentHtml: string;
}

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: "blank",
    name: "Blank Note",
    description: "Start fresh with an empty page.",
    defaultTitle: "",
    tags: [],
    contentHtml: "<p></p>",
  },
  {
    id: "daily-journal",
    name: "Daily Journal",
    description: "Reflect on highlights, lessons, and tomorrow.",
    defaultTitle: "Daily Reflection",
    tags: ["journal"],
    mood: "reflective",
    contentHtml:
      "<h2>Today's highlight</h2><p></p><h2>What I learned</h2><p></p><h2>How I'm feeling</h2><p></p><h2>Focus for tomorrow</h2><ul data-type=\"taskList\"><li data-type=\"taskItem\" data-checked=\"false\"><p></p></li></ul>",
  },
  {
    id: "todo-list",
    name: "To-Do List",
    description: "Simple checklist for tasks and priorities.",
    defaultTitle: "To-Do List",
    tags: ["tasks"],
    mood: "focused",
    contentHtml:
      "<h2>Top Priorities</h2><ul data-type=\"taskList\"><li data-type=\"taskItem\" data-checked=\"false\"><p></p></li><li data-type=\"taskItem\" data-checked=\"false\"><p></p></li><li data-type=\"taskItem\" data-checked=\"false\"><p></p></li></ul><h2>Later</h2><ul data-type=\"taskList\"><li data-type=\"taskItem\" data-checked=\"false\"><p></p></li></ul>",
  },
  {
    id: "meeting-notes",
    name: "Meeting Notes",
    description: "Agenda, discussion points, and action items.",
    defaultTitle: "Meeting Notes",
    tags: ["work"],
    mood: "focused",
    contentHtml:
      "<p><strong>Participants:</strong> </p><h2>Agenda</h2><ul><li><p></p></li></ul><h2>Key Notes</h2><p></p><h2>Action Items</h2><ul data-type=\"taskList\"><li data-type=\"taskItem\" data-checked=\"false\"><p></p></li></ul>",
  },
  {
    id: "personal-thoughts",
    name: "Personal Thoughts",
    description: "Unfiltered space to process what's on your mind.",
    defaultTitle: "Personal Thoughts",
    tags: ["thoughts"],
    mood: "calm",
    contentHtml:
      "<h2>What's on my mind</h2><p></p><h2>Why it matters</h2><p></p><blockquote><p></p></blockquote>",
  },
  {
    id: "gratitude-journal",
    name: "Gratitude Journal",
    description: "Three quiet things you appreciate today.",
    defaultTitle: "Gratitude Entry",
    tags: ["gratitude"],
    mood: "grateful",
    contentHtml:
      "<h2>Three things I'm grateful for</h2><ol><li><p></p></li><li><p></p></li><li><p></p></li></ol><h2>One small kindness today</h2><p></p>",
  },
  {
    id: "travel-journal",
    name: "Travel Journal",
    description: "Places visited, favorite moments, and tips.",
    defaultTitle: "Travel Entry",
    tags: ["travel"],
    mood: "happy",
    contentHtml:
      "<p><strong>Location:</strong> </p><h2>Favorite moments</h2><ul><li><p></p></li></ul><h2>Places &amp; food to remember</h2><p></p><h2>Notes for next time</h2><p></p>",
  },
];
