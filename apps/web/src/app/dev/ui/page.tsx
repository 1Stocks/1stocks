import { notFound } from "next/navigation";
import { DevUiShowcase } from "./components/dev-ui-showcase";

export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DevUiShowcase />;
}
