import Link from "next/link";
import Image from "next/image";

export function Navigation({ open }: { open: (name: string) => void }) {
  return (
    <nav className="pet-nav" aria-label="Основная навигация">
      <a href="#home" aria-current="page">
        <span><Image src="/images/home.svg" width={18} height={18} alt="" /></span>
        Главная
      </a>
      <Link href="/doctors"><Image src="/images/doctors.svg" width={16} height={18} alt="" />Врачи</Link>
      <button onClick={() => open("Обсуждения")}><Image src="/images/topics.svg" width={18} height={17} alt="" />Обсуждения</button>
      <button onClick={() => open("Питомцы")}><Image src="/images/pets.svg" width={18} height={18} alt="" />Питомцы</button>
    </nav>
  );
}
