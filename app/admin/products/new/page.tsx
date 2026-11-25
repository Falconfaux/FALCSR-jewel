import ProductForm from "@/components/ProductForm";
import { requireAdmin } from "@/lib/auth";

export default async function NewProduct() {
  await requireAdmin();
  return <ProductForm />;
}
