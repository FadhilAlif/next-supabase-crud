import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import supabase from "@/lib/db";
import { formatCurrency } from "@/lib/formatNumber";
import { IMenu } from "@/types/menu";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const Home = () => {
  const [menus, setMenus] = useState<IMenu[]>([]);
  const router = useRouter();

  const fetchMenus = async () => {
    const { data, error } = await supabase.from("menus").select("*");
    if (error) {
      console.error("Error fetching menus:", error);
    } else {
      setMenus(data || []);
    }
  };

  const handleAdminClick = () => {
    router.push("/admin");
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  console.log(menus);

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div className="text-3xl font-bold mb-4">Home</div>
        <Button
          size={"lg"}
          onClick={handleAdminClick}
          className="hover:cursor-pointer hover:bg-accent hover:text-accent-foreground"
        >
          Admin
        </Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Map Menus */}
        {menus.map((menu: IMenu) => (
          <Card key={menu.id} className="p-4">
            <CardContent>
              <Image
                src={menu.image_url}
                alt={menu.name}
                width={400}
                height={300}
                className="w-full h-[30vh] object-cover rounded-lg"
              />
              <div>
                <h2 className="text-xl font-semibold mt-4">{menu.name}</h2>
                <p className="text-gray-600 mt-2">{menu.description}</p>
                <p className="text-sm text-gray-500 mt-1">{menu.category}</p>
                <p className="text-lg font-bold mt-2">
                  {formatCurrency(menu.price)}
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Link href={`/menu/${menu.id}`} className="w-full">
                <Button className="w-full cursor-pointer" size={"lg"}>
                  Detail Menu
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Home;
