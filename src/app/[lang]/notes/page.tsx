import { NotesIndexClient } from "@/components/NotesIndexClient";
import { getAllNotes } from "@/lib/notes-loader";

export default function NotesPage() {
  const notes = getAllNotes();
  return <NotesIndexClient notes={notes} />;
}
