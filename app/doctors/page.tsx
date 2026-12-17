import Link from "next/link";
import { DoctorSearch } from "@/components/doctor-search";

export default async function Home({ searchParams }: { searchParams: Promise<{ llm?: string }> }) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <Link className="text-action text-primary" href="/">← Главная</Link>
      <h1 className="mt-3 text-display font-semibold">Поиск врача</h1>
      <p className="mt-4 max-w-xl text-body text-secondary">
        Выберите специализацию ветеринара для своего питомца. Имена и описания
        в каталоге вымышлены.
      </p>
      <DoctorSearch demo={(await searchParams).llm} />
    </main>
  );
}
