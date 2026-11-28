import { AdminApp } from "@/components/admin/AdminApp";
import { publishedContent } from "@/lib/content";

export default function AdminPage() {
  return <AdminApp published={publishedContent} />;
}
