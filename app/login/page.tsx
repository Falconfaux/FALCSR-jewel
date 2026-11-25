import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Log in" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return <div className="page"><AuthForm mode="login" next={typeof next === "string" ? next : "/account"} /></div>;
}
