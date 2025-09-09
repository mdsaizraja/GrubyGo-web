
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { getSellerData, saveProduct, uploadFile, type SellerData } from '@/lib/firestore';
import { ArrowLeft, Loader2, PackagePlus } from 'lucide-react';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const baseProductSchema = z.object({
  productName: z.string().min(3, 'Product name is required'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  productImage: z.any().refine(file => file instanceof File, 'Product image is required'),
  stockQuantity: z.coerce.number().min(0, "Stock can't be negative").optional(),
  shortDescription: z.string().optional(),
});

const grocerySubcategories = [
  { name: 'Fresh fruits & vegetables', slug: 'fresh-fruits-vegetables' },
  { name: 'Milk products', slug: 'milk-products' },
  { name: 'Snacks & beverages', slug: 'snacks-beverages' },
  { name: 'Cold drinks & juices', slug: 'cold-drinks-juices' },
  { name: 'Atta, rice, dal & oil', slug: 'staples' },
  { name: 'Personal & cleaning', slug: 'personal-cleaning' },
  { name: 'Baby care', slug: 'baby-care' },
  { name: 'Pet food', slug: 'pet-food' },
  { name: 'Puja needs', slug: 'puja-needs' },
  { name: 'Stationery', slug: 'stationery' },
  { name: 'Beauty & skincare', slug: 'beauty-skincare' },
];

const grocerySchema = baseProductSchema.extend({
  subcategory: z.string().min(1, 'Subcategory is required'),
  unitOfMeasure: z.string().min(1, 'Unit of measure is required'),
});

const electronicsSchema = baseProductSchema.extend({
  brand: z.string().min(2, 'Brand is required'),
  warrantyPeriod: z.string().min(2, 'Warranty is required'),
});

const foodSchema = baseProductSchema.extend({
  cuisine: z.string().min(3, 'Cuisine is required'),
  makingTime: z.coerce.number().min(0, "Making time can't be negative").optional(),
  unitOfMeasure: z.string().optional(),
  availabilityType: z.enum(['always', 'range'], { required_error: "You must select an availability type." }),
  availabilityStartTime: z.string().optional(),
  availabilityEndTime: z.string().optional(),
}).refine(data => {
    if (data.availabilityType === 'range') {
        return !!data.availabilityStartTime && !!data.availabilityEndTime;
    }
    return true;
}, {
    message: "Start and end times are required for time range availability.",
    path: ["availabilityStartTime"], // You can point to a specific field
});


const pharmacySchema = baseProductSchema.extend({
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
      subcategory: '',
      unitOfMeasure: '',
      brand: '',
      warrantyPeriod: '',
      cuisine: '',
      makingTime: undefined,
      availabilityType: 'always',
      availabilityStartTime: '',
      availabilityEndTime: '',
      prescriptionRequired: false,
      manufacturer: '',
    },
  });

  const availabilityType = useWatch({
      control: form.control,
      name: 'availabilityType',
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
                  productData = { ...commonData, category: 'grocery', subcategory: values.subcategory, unitOfMeasure: values.unitOfMeasure };
                  break;
              case 'electronics':
                  productData = { ...commonData, category: 'electronics', brand: values.brand, warrantyPeriod: values.warrantyPeriod };
                  break;
              case 'food':
                  productData = { 
                      ...commonData, 
                      category: 'food', 
                      restaurantName: sellerData.shopName, 
                      cuisine: values.cuisine, 
                      makingTime: values.makingTime,
                      unitOfMeasure: values.unitOfMeasure,
                      availabilityType: values.availabilityType,
                      availabilityStartTime: values.availabilityStartTime,
                      availabilityEndTime: values.availabilityEndTime,
                  };
                  break;
              case 'pharmacy':
                  productData = { ...commonData, category: 'pharmacy', prescriptionRequired: values.prescriptionRequired, manufacturer: values.manufacturer };
                  break;
              default:
                throw new Error("Invalid seller category");
          }
          
          // Remove undefined values to prevent Firestore errors
          Object.keys(productData).forEach(key => {
            if (productData[key] === undefined) {
              delete productData[key];
            }
          });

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
  
  const getPlaceholder = (field: 'productName' | 'shortDescription') => {
    const placeholders = {
        electronics: {
            productName: "e.g., iPhone 15 Pro, Macbook Air M3",
            shortDescription: "e.g., Latest model with A17 Pro chip..."
        },
        food: {
            productName: "e.g., Chicken Biryani, Paneer Butter Masala",
            shortDescription: "e.g., Served with raita and salad..."
        },
        grocery: {
            productName: "e.g., Organic Apples, Whole Wheat Bread",
            shortDescription: "e.g., Freshly picked from the farm..."
        },
        pharmacy: {
            productName: "e.g., Paracetamol 500mg, Vitamin C Tablets",
            shortDescription: "e.g., Pack of 10 tablets..."
        },
        default: {
            productName: "Enter product name",
            shortDescription: "Describe your product briefly..."
        }
    };
    const category = sellerData?.category as keyof typeof placeholders | undefined;
    return category ? placeholders[category][field] : placeholders.default[field];
  }
  
  const renderCategoryFields = () => {
    switch(sellerData?.category) {
      case 'grocery':
        return (
            <>
                <FormField
                    control={form.control}
                    name="subcategory"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Subcategory <span className="text-destructive">*</span></FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a subcategory" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {grocerySubcategories.map(sub => (
                                        <SelectItem key={sub.slug} value={sub.slug}>{sub.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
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
            </>
        );
      case 'electronics':
        return (
          <>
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
                  name="makingTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Making Time (in minutes)</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" placeholder="e.g., 15" {...field} value={field.value ?? ''} />
                      </FormControl>
                       <FormDescription>Time it takes to prepare this dish.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                    control={form.control}
                    name="availabilityType"
                    render={({ field }) => (
                        <FormItem className="sm:col-span-2 space-y-3">
                            <FormLabel>Availability <span className="text-destructive">*</span></FormLabel>
                            <FormControl>
                                <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col space-y-1"
                                >
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                    <RadioGroupItem value="always" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                    Always Available
                                    </FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                    <RadioGroupItem value="range" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                    Specific Time Range
                                    </FormLabel>
                                </FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {availabilityType === 'range' && (
                    <>
                        <FormField
                            control={form.control}
                            name="availabilityStartTime"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Start Time</FormLabel>
                                    <FormControl>
                                        <Input type="time" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="availabilityEndTime"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>End Time</FormLabel>
                                    <FormControl>
                                        <Input type="time" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </>
                )}
            </>
        )
      case 'pharmacy':
        return (
          <>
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
                    <RadioGroup
                      onValueChange={(value) => field.onChange(value === 'true')}
                      defaultValue={String(field.value)}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="true" />
                        </FormControl>
                        <FormLabel className="font-normal">Yes</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="false" />
                        </FormControl>
                        <FormLabel className="font-normal">No</FormLabel>
                      </FormItem>
                    </RadioGroup>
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
                        <Input placeholder={getPlaceholder('productName')} {...field} />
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
                        <Textarea placeholder={getPlaceholder('shortDescription')} {...field} value={field.value ?? ''}/>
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
