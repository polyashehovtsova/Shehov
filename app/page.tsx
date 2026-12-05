import { DoctorSearch } from "@/components/doctor-search";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <p className="text-caption font-semibold text-primary">ExoVet</p>
      <h1 className="mt-3 text-display font-semibold">Поиск врача</h1>
      <p className="mt-4 max-w-xl text-body text-secondary">
        Выберите специализацию ветеринара для своего питомца. Имена и описания
        в каталоге вымышлены.
      </p>
      <DoctorSearch />
    </main>
  );
}
