
'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useCart } from '@/context/cart-context';
import { products } from '@/lib/data';
import { useState } from 'react';
import { ShoppingCart, Minus, Plus, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';


const formSchema = z.object({
  file: z.any().refine(files => files?.length === 1, 'File is required.'),
  color: z.enum(['bw', 'color'], { required_error: 'Please select a color option.' }),
  quantity: z.number().min(1, 'Quantity must be at least 1.'),
});

export function XeroxForm() {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [fileName, setFileName] = useState('');

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      color: 'bw',
      quantity: 1,
    },
  });

  const file = watch('file');

  const xeroxProduct = products.find(p => p.id === 13);
  const colorPriceMultiplier = { bw: 1, color: 2.5 };
  const selectedColor = watch('color') as 'bw' | 'color';

  if (!xeroxProduct) {
    return <div>Xerox product not found.</div>;
  }

  const handleAddToCart = () => {
    // This is a simplified version. In a real app, you'd handle file upload
    // and associate the custom options with the cart item.
    const productToAdd = {
        ...xeroxProduct,
        price: xeroxProduct.price * colorPriceMultiplier[selectedColor],
        name: `${xeroxProduct.name} (${selectedColor === 'bw' ? 'B&W' : 'Color'})`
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
            <Label htmlFor="file-upload" className={cn("flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80", errors.file ? 'border-destructive' : 'border-border' )}>
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-8 h-8 mb-3 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-muted-foreground">{fileName || 'PDF, DOCX, JPG (MAX. 5MB)'}</p>
                </div>
                <Controller
                    name="file"
                    control={control}
                    render={({ field }) => (
                        <Input id="file-upload" type="file" className="hidden" onChange={(e) => {
                            field.onChange(e.target.files);
                            if (e.target.files && e.target.files[0]) {
                                setFileName(e.target.files[0].name);
                            }
                        }} />
                    )}
                />
            </Label>
            {errors.file && <p className="text-sm font-medium text-destructive mt-2">{errors.file.message as string}</p>}
        </div>

      <Controller
        name="color"
        control={control}
        render={({ field }) => (
          <div className="space-y-2">
            <Label>Color Option</Label>
            <RadioGroup
              onValueChange={field.onChange}
              defaultValue={field.value}
              className="flex gap-4"
            >
              <Label className="flex items-center gap-2 p-3 border rounded-md cursor-pointer flex-1 justify-center hover:bg-muted [&:has([data-state=checked])]:bg-muted [&:has([data-state=checked])]:border-primary">
                <RadioGroupItem value="bw" />
                Black & White
              </Label>
              <Label className="flex items-center gap-2 p-3 border rounded-md cursor-pointer flex-1 justify-center hover:bg-muted [&:has([data-state=checked])]:bg-muted [&:has([data-state=checked])]:border-primary">
                <RadioGroupItem value="color" />
                Color
              </Label>
            </RadioGroup>
          </div>
        )}
      />

      <div className="space-y-2">
        <Label>Quantity (Pages)</Label>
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
            Total: ${(xeroxProduct.price * colorPriceMultiplier[selectedColor] * quantity).toFixed(2)}
        </div>
        <Button type="submit" size="lg">
            <ShoppingCart className="mr-2 h-5 w-5" />
            Add to Cart
        </Button>
      </div>
    </form>
  );
}
