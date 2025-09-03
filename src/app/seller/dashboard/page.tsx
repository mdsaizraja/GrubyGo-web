
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Package, ShoppingCart, ArrowUpRight, PlusCircle } from 'lucide-react';
import Link from 'next/link';

const stats = [
  { title: 'Total Revenue', value: '$45,231.89', change: '+20.1% from last month', icon: <DollarSign className="h-4 w-4 text-muted-foreground" /> },
  { title: 'Sales', value: '+12,234', change: '+19% from last month', icon: <ShoppingCart className="h-4 w-4 text-muted-foreground" /> },
  { title: 'New Orders', value: '+573', change: '+201 since last hour', icon: <Package className="h-4 w-4 text-muted-foreground" /> },
];


export default function SellerDashboard() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold font-headline">Seller Dashboard</h1>
         <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Product
          </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>An overview of your most recent sales.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Placeholder for recent orders list */}
            <div className="text-center py-12 text-muted-foreground">
              <p>No recent orders to display.</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Your Products</CardTitle>
            <CardDescription>Manage your inventory and view product performance.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Placeholder for products list */}
             <div className="text-center py-12 text-muted-foreground">
              <p>You haven't added any products yet.</p>
               <Button variant="link" asChild className="mt-2">
                <Link href="#">Add a product to get started</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
