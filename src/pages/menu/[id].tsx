import supabase from "@/lib/db";
import { IMenu } from "@/types/menu";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatNumber";

const DetailMenu = () => {
  const router = useRouter();
  const { id } = router.query;

  const [menu, setMenu] = useState<IMenu | null>(null);

  const fetchMenu = async (menuId: string | string[]) => {
    const { data, error } = await supabase
      .from("menus")
      .select("*")
      .eq("id", menuId)
      .single();

    console.log(data);
    if (error) {
      console.error("Error fetching detail menu:", error);
    } else {
      setMenu(data);
    }
  };

  useEffect(() => {
    if (id) {
      fetchMenu(id);
    }
  }, [id]);
  return (
    <div className="container mx-auto py-8">
      {menu ? (
        <Card className="max-w-2xl mx-auto p-6">
          <Image
            src={menu.image_url}
            alt={menu.name}
            width={400}
            height={300}
            className="w-full h-64 object-cover rounded-lg mb-4"
          />
          <h1 className="text-2xl font-bold mb-2">{menu.name}</h1>
          <p className="text-gray-600 mb-2">ID: {menu.id}</p>
          <p className="text-gray-600 mb-2">Category: {menu.category}</p>
          <p className="text-lg font-semibold mb-2">
            Price: {formatCurrency(menu.price)}
          </p>
          <p className="text-gray-700">{menu.description}</p>
        </Card>
      ) : (
        <p className="text-center">Loading...</p>
      )}
    </div>
  );
};

export default DetailMenu;
