import "./home.css";
import { Home } from "@/components/home/home";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;
  return <Home key={state} state={state ?? "empty"} />;
}
