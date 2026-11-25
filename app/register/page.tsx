import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Sign up" };

export default async function Page({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;
  return <div className="page"><AuthForm mode="register" next={typeof next === "string" ? next : "/account"} /></div>;
}
