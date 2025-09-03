
'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCart } from '@/context/cart-context';
import { products } from '@/lib/data';
import { useState } from 'react';
import { ShoppingCart, Minus, Plus, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const formSchema = z.object({
  file: z.any().refine(files => files?.length === 1, 'Photo is required.'),
  quantity: z.number().min(1, 'Quantity must be at least 1.'),
});

export function PassportPhotoForm() {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [preview, setPreview] = useState<string | null>(null);

  const { control, handleSubmit, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      quantity: 1,
    },
  });

  const passportProduct = products.find(p => p.id === 14);

  if (!passportProduct) {
    return <div>Passport photo product not found.</div>;
  }
  
  const handleAddToCart = () => {
    // This is a simplified version. In a real app, you'd handle file upload
    // and associate the custom options with the cart item.
     const productToAdd = {
        ...passportProduct,
        name: `${passportProduct.name} (Set of 8)`
    };

    for (let i = 0; i < quantity; i++) {
      addToCart(productToAdd);
    }
    
    toast({
        title: "Added to cart!",
        description: `${quantity} x ${productToAdd.name} has been added to your cart.`,
    });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleAddToCart(); }} className="space-y-6">
        <div>
            <Label htmlFor="photo-upload" className={cn("flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80", errors.file ? 'border-destructive' : 'border-border' )}>
                {preview ? (
                    <Image src={preview} alt="Photo preview" width={150} height={150} className="object-contain h-full w-full p-2" />
                ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadCloud className="w-8 h-8 mb-3 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span></p>
                        <p className="text-xs text-muted-foreground">JPG, PNG (up to 5MB)</p>
                    </div>
                )}
                <Controller
                    name="file"
                    control={control}
                    render={({ field }) => (
                        <Input id="photo-upload" type="file" accept="image/png, image/jpeg" className="hidden" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                field.onChange([file]);
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                    setPreview(reader.result as string);
                                };
셔reader.readAsDataURL(file);
                            }
                        }} />
                    )}
                />
            </Label>
            {errors.file && <p className="text-sm font-medium text-destructive mt-2">{errors.file.message as string}</p>}
        </div>

      <div className="space-y-2">
        <Label>Quantity (Sets of 8 Photos)</Label>
        <div className="flex items-center gap-2">
            <Button type="button" size="icon" variant="outline" onClick={() => setQuantity(q => Math.max(1, q - 1))} className="h-10 w-10">
                <Minus className="h-4 w-4" />
            </Button>
            <Input
                type="number"
                className="w-20 text-center text-lg font-bold"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
                min="1"
            />
            <Button type="button" size="icon" variant="outline" onClick={() => setQuantity(q => q + 1)} className="h-10 w-10">
                <Plus className="h-4 w-4" />
            </Button>
        </div>
      </div>
      
      <div className="flex items-center justify-between pt-4">
        <div className="text-2xl font-bold">
            Total: ${(passportProduct.price * quantity).toFixed(2)}
        </div>
        <Button type="submit" size="lg">
            <ShoppingCart className="mr-2 h-5 w-5" />
            Add to Cart
        </Button>
      </div>
    </form>
  );
}
