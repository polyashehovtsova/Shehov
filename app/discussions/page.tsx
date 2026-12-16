import "../home.css";
import "./discussions.css";
import { Discussions } from "@/components/discussions/discussions";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ state?: string }>
}) {
  const { state = "intro" } = await searchParams;
  return <Discussions key={state} state={state}/>;
}
