import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import supabase from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/formatNumber";
import { IMenu } from "@/types/menu";
import { Ellipsis, Package } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const AdminPage = () => {
  const [menus, setMenus] = useState<IMenu[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<IMenu | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [menuToDelete, setMenuToDelete] = useState<number | null>(null);

  const fetchMenus = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.from("menus").select("*");
      if (error) {
        console.error("Error fetching menus:", error);
        toast.error("Failed to fetch menus");
      } else {
        setMenus(data || []);
      }
    } catch (error) {
      console.error("Error fetching menus:", error);
      toast.error("An error occurred while fetching menus");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMenu = async (id: number) => {
    try {
      const { error } = await supabase.from("menus").delete().eq("id", id);
      if (error) {
        console.error("Error deleting menu:", error);
        toast.error("Failed to delete menu");
      } else {
        toast.success("Menu deleted successfully");
        fetchMenus();
      }
    } catch (error) {
      console.error("Error deleting menu:", error);
      toast.error("An error occurred while deleting menu");
    } finally {
      setDeleteDialogOpen(false);
      setMenuToDelete(null);
    }
  };

  const handleOpenDeleteDialog = (id: number) => {
    setMenuToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleAddMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const menuData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: Number(formData.get("price")),
      category: formData.get("category") as string,
      image_url: formData.get("image_url") as string,
    };

    try {
      const { data, error, status } = await supabase
        .from("menus")
        .insert(menuData)
        .select();
      if (error) {
        console.error("Error adding menu:", error);
        toast.error("Failed to add menu");
      } else {
        if (data && status === 201) {
          setMenus((prev) => [...data, ...prev]);
          toast.success("Menu added successfully");
          setCreateModalOpen(false);
          (e.target as HTMLFormElement).reset();
        }
        fetchMenus();
      }
    } catch (error) {
      console.error("Error adding menu:", error);
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMenu) return;

    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const menuData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: Number(formData.get("price")),
      category: formData.get("category") as string,
      image_url: formData.get("image_url") as string,
    };

    try {
      const { data, error } = await supabase
        .from("menus")
        .update(menuData)
        .eq("id", selectedMenu.id)
        .select();

      if (error) {
        console.error("Error updating menu:", error);
        toast.error("Failed to update menu");
      } else {
        if (data) {
          setMenus((prev) =>
            prev.map((menu) => (menu.id === selectedMenu.id ? data[0] : menu))
          );
          toast.success("Menu updated successfully");
          setUpdateModalOpen(false);
          setSelectedMenu(null);
        }
        fetchMenus();
      }
    } catch (error) {
      console.error("Error updating menu:", error);
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenUpdateModal = (menu: IMenu) => {
    setSelectedMenu(menu);
    setUpdateModalOpen(true);
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  console.log(menus);

  return (
    <div className="container mx-auto py-8">
      <div className="mb-4 w-full flex justify-between">
        <div className="text-3xl font-bold">Menu</div>
        <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="font-bold hover:cursor-pointer">
              Add New Menu
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleAddMenu} className="space-y-4">
              <DialogHeader>Add Menu</DialogHeader>
              <DialogDescription>
                Create a New Menu by filling the form below.
              </DialogDescription>
              <div className="grid w-full gap-4">
                {/* Name */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="name">
                    Name<span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Menu Name"
                    required
                  />
                </div>
                {/* Price */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="price">
                    Price<span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    placeholder="Menu Price"
                    required
                  />
                </div>
                {/* Category */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="category">
                    Category<span className="text-red-500">*</span>
                  </Label>
                  <Select name="category" required>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="beverage">Beverage</SelectItem>
                      <SelectItem value="dessert">Dessert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {/* Description */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="description">
                    Description<span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Menu Description"
                    className="resize-none h-22"
                    required
                  />
                </div>
                {/* Image */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="image">Image</Label>
                  <Input
                    id="image_url"
                    name="image_url"
                    placeholder="Image URL"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setCreateModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Spinner className="mr-2" />
                      Adding...
                    </>
                  ) : (
                    "Add Menu"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="">
        {/* Update Modal */}
        <Dialog open={updateModalOpen} onOpenChange={setUpdateModalOpen}>
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleUpdateMenu} className="space-y-4">
              <DialogHeader>Update Menu</DialogHeader>
              <DialogDescription>
                Update the menu information below.
              </DialogDescription>
              <div className="grid w-full gap-4">
                {/* Name */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="update-name">Name</Label>
                  <Input
                    id="update-name"
                    name="name"
                    placeholder="Menu Name"
                    defaultValue={selectedMenu?.name}
                    required
                  />
                </div>
                {/* Price */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="update-price">Price</Label>
                  <Input
                    id="update-price"
                    name="price"
                    type="number"
                    placeholder="Menu Price"
                    defaultValue={selectedMenu?.price}
                    required
                  />
                </div>
                {/* Category */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="update-category">Category</Label>
                  <Select
                    name="category"
                    defaultValue={selectedMenu?.category}
                    required
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="beverage">Beverage</SelectItem>
                      <SelectItem value="dessert">Dessert</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {/* Description */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="update-description">Description</Label>
                  <Textarea
                    id="update-description"
                    name="description"
                    placeholder="Menu Description"
                    className="resize-none h-22"
                    defaultValue={selectedMenu?.description}
                    required
                  />
                </div>
                {/* Image */}
                <div className="grid w-full gap-1 5">
                  <Label htmlFor="update-image">Image</Label>
                  <Input
                    id="update-image_url"
                    name="image_url"
                    placeholder="Image URL"
                    defaultValue={selectedMenu?.image_url}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setUpdateModalOpen(false);
                    setSelectedMenu(null);
                  }}
                  disabled={isSubmitting}
                  type="button"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Spinner className="mr-2" />
                      Updating...
                    </>
                  ) : (
                    "Update Menu"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Alert Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                menu item from the database.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setMenuToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => menuToDelete && handleDeleteMenu(menuToDelete)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Table of menus will go here */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-neutral-800 font-bold">
                Product Name
              </TableHead>
              <TableHead className="text-neutral-800 font-bold">
                Description
              </TableHead>
              <TableHead className="text-neutral-800 font-bold">
                Price
              </TableHead>
              <TableHead className="text-neutral-800 font-bold">
                Category
              </TableHead>
              <TableHead className="text-neutral-800 font-bold">
                Created At
              </TableHead>
              <TableHead className="text-neutral-800 font-bold">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              // Loading Skeleton
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell className="flex gap-3 items-center w-full">
                    <Skeleton className="size-12 rounded-lg" />
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-8" />
                  </TableCell>
                </TableRow>
              ))
            ) : menus.length === 0 ? (
              // Empty State
              <TableRow>
                <TableCell colSpan={6} className="h-[400px]">
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Package className="size-6" />
                      </EmptyMedia>
                      <EmptyTitle>No menus found</EmptyTitle>
                      <EmptyDescription>
                        You haven&apos;t added any menus yet. Click the
                        &quot;Add New Menu&quot; button to get started!
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              menus.map((menu: IMenu) => (
                <TableRow key={menu.id}>
                  <TableCell className="flex gap-3 items-center w-full">
                    <Image
                      src={menu.image_url}
                      alt={menu.name}
                      width={50}
                      height={50}
                      className="aspect-square object-cover rounded-lg"
                    />
                    {menu.name}
                  </TableCell>
                  <TableCell>
                    {/* {menu.description.split(" ").slice(0, 5).join(" ") + "..."} */}
                    {menu.description}
                  </TableCell>
                  <TableCell>{formatCurrency(menu.price)}</TableCell>
                  <TableCell className="capitalize">{menu.category}</TableCell>
                  <TableCell>{formatDate(menu.created_at)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild className="cursor-pointer">
                        <Ellipsis />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-40">
                        <DropdownMenuGroup>
                          <DropdownMenuItem
                            onClick={() => handleOpenUpdateModal(menu)}
                          >
                            Update
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            className="text-red-400 "
                            onClick={() => handleOpenDeleteDialog(menu.id)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminPage;
