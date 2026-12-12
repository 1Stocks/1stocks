import { redirect } from "next/navigation";

export default function OrderRoute() {
  redirect("/history?jenis=trading");
}
