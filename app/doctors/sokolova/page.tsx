import "../../home.css";
import "./profile.css";
import { Profile } from "@/components/profile/profile";

export default async function Page({searchParams}: {
  searchParams: Promise<{state?: string; from?: string}>
}) {
  const {state = "success", from} = await searchParams;
  return <Profile key={state} state={state} fromThread={from === "thread"}/>;
}
