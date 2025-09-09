
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { getSellerData, saveProduct, uploadFile, type SellerData } from '@/lib/firestore';
import { ArrowLeft, Loader2, PackagePlus } from 'lucide-react';
import Link from 'next/link';

const baseProductSchema = z.object({
  productName: z.string().min(3, 'Product name is required'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  productImage: z.any().refine(file => file instanceof File, 'Product image is required'),
  stockQuantity: z.coerce.number().min(0, "Stock can't be negative").optional(),
  shortDescription: z.string().optional(),
});

const grocerySchema = baseProductSchema.extend({
  unitOfMeasure: z.string().min(1, 'Unit of measure is required'),
});

const electronicsSchema = baseProductSchema.extend({
  subcategory: z.string().min(2, 'Subcategory is required'),
  brand: z.string().min(2, 'Brand is required'),
  warrantyPeriod: z.string().min(2, 'Warranty is required'),
});

const foodSchema = baseProductSchema.extend({
  cuisine: z.string().min(3, 'Cuisine is required'),
  unitOfMeasure: z.string().optional(),
  availability: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one availability.",
  }),
});

const pharmacySchema = baseProductSchema.extend({
  subcategory: z.string().min(3, 'Subcategory is required'),
  prescriptionRequired: z.boolean().default(false),
  manufacturer: z.string().min(3, 'Manufacturer is required'),
});

type FormValues = z.infer<typeof baseProductSchema> & 
                  z.infer<typeof grocerySchema> & 
                  z.infer<typeof electronicsSchema> &
                  z.infer<typeof foodSchema> &
                  z.infer<typeof pharmacySchema>;


export default function NewProductPage() {
  const { user, userType, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [sellerData, setSellerData] = useState<SellerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/seller/login');
      } else if (userType && userType !== 'seller') {
        router.push(`/${userType}/dashboard`);
      } else if (user) {
        getSellerData(user.uid).then(data => {
          if (data && data.approvalStatus === 'approved') {
            setSellerData(data);
          } else {
             // Redirect if not approved or no data
            toast({ title: "Access Denied", description: "Your account is not approved to add products.", variant: "destructive" });
            router.push('/seller/dashboard');
          }
          setLoading(false);
        });
      }
    }
  }, [user, userType, authLoading, router, toast]);

  const getSchema = () => {
    switch (sellerData?.category) {
      case 'grocery': return grocerySchema;
      case 'electronics': return electronicsSchema;
      case 'food': return foodSchema;
      case 'pharmacy': return pharmacySchema;
      default: return baseProductSchema;
    }
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(getSchema()),
    defaultValues: {
      productName: '',
      price: 0,
      stockQuantity: undefined,
      shortDescription: '',
      unitOfMeasure: '',
      subcategory: '',
      brand: '',
      warrantyPeriod: '',
      cuisine: '',
      availability: [],
      prescriptionRequired: false,
      manufacturer: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
      if (!user || !sellerData) return;
      setIsSubmitting(true);
      toast({ title: 'Adding Product...', description: 'Please wait while we upload the image and save the data.' });

      try {
          const imageFile = values.productImage as File;
          const imageUrl = await uploadFile(imageFile, `products/${user.uid}/${Date.now()}-${imageFile.name}`);

          const commonData = {
              sellerUid: user.uid,
              productName: values.productName,
              price: values.price,
              productImage: imageUrl,
              stockQuantity: values.stockQuantity,
              shortDescription: values.shortDescription,
          };
          
          let productData: any;

          switch (sellerData.category) {
              case 'grocery':
                  productData = { ...commonData, category: 'grocery', unitOfMeasure: values.unitOfMeasure };
                  break;
              case 'electronics':
                  productData = { ...commonData, category: 'electronics', subcategory: values.subcategory, brand: values.brand, warrantyPeriod: values.warrantyPeriod };
                  break;
              case 'food':
                  productData = { ...commonData, category: 'food', restaurantName: sellerData.shopName, cuisine: values.cuisine, unitOfMeasure: values.unitOfMeasure, availability: values.availability };
                  break;
              case 'pharmacy':
                  productData = { ...commonData, category: 'pharmacy', subcategory: values.subcategory, prescriptionRequired: values.prescriptionRequired, manufacturer: values.manufacturer };
                  break;
              default:
                throw new Error("Invalid seller category");
          }

          await saveProduct(productData);

          toast({ title: 'Success', description: 'Product added successfully!' });
          router.push('/seller/products');

      } catch (error) {
          console.error('Error adding product:', error);
          const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
          toast({ title: 'Error', description: `Failed to add product. ${errorMessage}`, variant: 'destructive' });
      } finally {
          setIsSubmitting(false);
      }
  };

  if (loading || authLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  const renderCategoryFields = () => {
    switch(sellerData?.category) {
      case 'grocery':
        return (
          <FormField
            control={form.control}
            name="unitOfMeasure"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unit of Measure <span className="text-destructive">*</span></FormLabel>
                <FormControl>
                  <Input placeholder="e.g., kg, gm, piece, pack" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case 'electronics':
        return (
          <>
            <FormField
              control={form.control}
              name="subcategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subcategory <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Mobile, Laptop, Accessories" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="brand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Apple, Samsung" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="warrantyPeriod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Warranty Period <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 1 year, 6 months" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        );
       case 'food':
        return (
            <>
                <div className="sm:col-span-2">
                    <Label>Restaurant Name</Label>
                    <Input value={sellerData.shopName} disabled />
                </div>
                <FormField
                    control={form.control}
                    name="cuisine"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Cuisine / Category <span className="text-destructive">*</span></FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., North Indian, Appetizer" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="unitOfMeasure"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Unit of Measure (optional)</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., For 1, 500g, Pack of 6" {...field} value={field.value ?? ''} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="availability"
                    render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                        <FormLabel>Availability <span className="text-destructive">*</span></FormLabel>
                        <FormDescription>Select when this dish is available.</FormDescription>
                        <div className="flex flex-wrap gap-4 pt-2">
                             {['breakfast', 'lunch', 'dinner'].map((item) => (
                                <FormField
                                    key={item}
                                    control={form.control}
                                    name="availability"
                                    render={({ field }) => {
                                    return (
                                        <FormItem
                                        key={item}
                                        className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(item)}
                                                onCheckedChange={(checked) => {
                                                    return checked
                                                    ? field.onChange([...(field.value || []), item])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                            (value) => value !== item
                                                        )
                                                        )
                                                }}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal capitalize">{item}</FormLabel>
                                        </FormItem>
                                    )
                                    }}
                                />
                                ))}
                        </div>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </>
        )
      case 'pharmacy':
        return (
          <>
            <FormField
              control={form.control}
              name="subcategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subcategory <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., OTC, Prescription" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="manufacturer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Manufacturer / Brand <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Cipla, Sun Pharma" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="prescriptionRequired"
              render={({ field }) => (
                <FormItem className="sm:col-span-2 flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Prescription Required?</FormLabel>
                     <FormDescription>
                        Check this if a doctor's prescription is mandatory for this item.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 dark:bg-zinc-900 p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl">
         <div className="mb-6">
            <Link href="/seller/dashboard">
                <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Button>
            </Link>
        </div>
        <Card className="w-full shadow-lg">
          <CardHeader>
            <CardTitle>Add a New Product</CardTitle>
            <CardDescription>Fill in the details for your new product. Fields marked with <span className="text-destructive">*</span> are required.</CardDescription>
          </CardHeader>
          <CardContent>
             <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="productName"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Product Name <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Organic Apples" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (INR) <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input type="number" min="0" placeholder="e.g., 150" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                    control={form.control}
                    name="productImage"
                    render={({ field: { onChange, value, ...rest } }) => (
                        <FormItem>
                            <FormLabel>Product Image <span className="text-destructive">*</span></FormLabel>
                            <FormControl>
                                <Input type="file" accept="image/*" onChange={e => onChange(e.target.files?.[0])} {...rest} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {renderCategoryFields()}

                 <FormField
                  control={form.control}
                  name="stockQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stock Quantity (optional)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" placeholder="e.g., 100" {...field} value={field.value ?? ''} />
                      </FormControl>
                       <FormDescription>Leave blank if you don't track inventory.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="shortDescription"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Short Description (optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., Freshly picked from the farm..." {...field} value={field.value ?? ''}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="sm:col-span-2 text-right">
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PackagePlus className="mr-2 h-4 w-4" />}
                        Add Product
                    </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    