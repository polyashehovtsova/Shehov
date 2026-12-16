import Link from "next/link";
import Image from "next/image";

export function Navigation({ open, doctors = false, topics = false }: { doctors?: boolean; topics?: boolean; open: (name: string) => void }) {
  return (
    <nav className="pet-nav" aria-label="Основная навигация">
      {topics || doctors ? <Link href="/"><Image src="/images/home.svg" width={18} height={18} alt=""/>Главная</Link> : <a href="#home" aria-current="page">
        <span><Image src="/images/home.svg" width={18} height={18} alt="" /></span>
        Главная
      </a>}
      <Link href="/doctors" aria-current={doctors ? "page" : undefined}>{doctors ? <span><Image src="/images/doctors.svg" width={16} height={18} alt="" /></span> : <Image src="/images/doctors.svg" width={16} height={18} alt="" />}Врачи</Link>
      <Link href={topics ? "/discussions?state=success" : "/discussions"} aria-current={topics ? "page" : undefined}>{topics ? <span><Image src="/images/topics.svg" width={18} height={17} alt="" /></span> : <Image src="/images/topics.svg" width={18} height={17} alt="" />}Обсуждения</Link>
      <button onClick={() => open("Питомцы")}><Image src="/images/pets.svg" width={18} height={18} alt="" />Питомцы</button>
    </nav>
  );
}
