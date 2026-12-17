"use client";

import { SpecialtyPicker } from './specialty-picker';
import Link from "next/link";
import { useState } from "react";

const doctors = [
  {
    id: "sokolova",
    name: "Анна Соколова",
    specialty: "Герпетолог",
    animals: "Рептилии",
  },
  {
    id: "belova",
    name: "Мария Белова",
    specialty: "Орнитолог",
    animals: "Птицы",
  },
  {
    id: "morozov",
    name: "Илья Морозов",
    specialty: "Ратолог",
    animals: "Грызуны",
  },
];

const specialties = Array.from(new Set(doctors.map((doctor) => doctor.specialty)));

export function DoctorSearch({ demo }: { demo?: string }) {
  const [specialty, setSpecialty] = useState("");
  const visibleDoctors = specialty
    ? doctors.filter((doctor) => doctor.specialty === specialty)
    : doctors;

  return (
    <section className="mt-8" aria-labelledby="doctor-results">
      <SpecialtyPicker demo={demo} choose={setSpecialty} />
      <label className="mb-2 font-semibold" htmlFor="doctor-specialty">
        Специализация
      </label>
      <select
        id="doctor-specialty"
        className="max-w-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        value={specialty}
        onChange={(event) => setSpecialty(event.target.value)}
      >
        <option value="">Все специалисты</option>
        {specialties.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <h2 id="doctor-results" className="mt-8 text-title font-semibold">
        Врачи
      </h2>
      <p className="mt-2 text-caption text-secondary" role="status">
        Найдено: {visibleDoctors.length}
      </p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleDoctors.map((doctor) => (
          <li
            key={doctor.id}
            className="rounded-card border border-line bg-surface p-5 shadow-card"
          >
            <h3 className="text-body font-semibold">{doctor.id === "sokolova" ? <Link className="underline" href="/doctors/sokolova">{doctor.name}</Link> : doctor.name}</h3>
            <p className="mt-2 text-body text-primary">{doctor.specialty}</p>
            <p className="mt-1 text-caption text-secondary">{doctor.animals}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
