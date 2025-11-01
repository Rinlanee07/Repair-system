// app/settings/page.tsx
'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';

// ===== MOCK DATA (will be replaced with API calls later) =====
const mockShopSetting = {
  shopName: 'Shop',
  shopAddress: '123 Tech Lane, Bangkok',
  companyName: 'Co., Ltd.',
  companyAddress: '456 Business Rd, Bangkok',
  contact: {
    tel: '02-345-6789',
    email: 'contact@pp.com',
    lineId: '@repair',
  },
};

const mockDeviceTypes = [
  { id: '1', category: 'Printer', brand: 'Epson', model: 'L3250' },
  { id: '2', category: 'Printer', brand: 'HP', model: 'DeskJet 2720' },
  { id: '3', category: 'Cash Drawer', brand: 'Posiflex', model: 'CD-80' },
  { id: '4', category: 'Snooz', brand: '-', model: 'v1.2' },
];

type DeviceCategory = 'Printer' | 'Cash Drawer' | 'Snooz';

const CATEGORIES: DeviceCategory[] = ['Printer', 'Cash Drawer', 'Snooz'];

export default function SettingsPage() {
  // === Shop Setting State ===
  const [shop, setShop] = useState(mockShopSetting);

  // === Device Types State ===
  const [devices, setDevices] = useState(mockDeviceTypes);
  const [newDevice, setNewDevice] = useState({
    category: 'Printer' as DeviceCategory,
    brand: '',
    model: '',
  });

  // Handlers
  const handleShopChange = (field: string, value: string) => {
    if (field.startsWith('contact.')) {
      const subField = field.split('.')[1];
      setShop({
        ...shop,
        contact: { ...shop.contact, [subField]: value },
      });
    } else {
      setShop({ ...shop, [field]: value });
    }
  };

  const handleSaveShop = () => {
    console.log('Saving shop setting:', shop);
    // TODO: call API (e.g., PATCH /api/settings/organization/{id})
    toast({ title: 'Shop settings saved successfully!' });
  };

  const handleAddDevice = () => {
    if (!newDevice.model.trim()) return;
    const device = {
      id: `${Date.now()}`,
      ...newDevice,
    };
    setDevices([...devices, device]);
    setNewDevice({ category: 'Printer', brand: '', model: '' });
    toast({ title: 'Device added successfully!' });
  };

  const handleDeleteDevice = (id: string) => {
    // TODO: check if in use before delete
    setDevices(devices.filter((d) => d.id !== id));
    toast({ title: 'Device deleted successfully!' });
  };

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">System Settings</h1>

      <Tabs defaultValue="shop" className="w-full">
        <TabsList>
          <TabsTrigger value="shop">Shop & Company</TabsTrigger>
          <TabsTrigger value="devices">Device Types</TabsTrigger>
        </TabsList>

        {/* Tab: Shop & Company */}
        <TabsContent value="shop" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Shop and Company Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Shop Name</label>
                  <Input
                    value={shop.shopName}
                    onChange={(e) => handleShopChange('shopName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Shop Address</label>
                  <Textarea
                    value={shop.shopAddress}
                    onChange={(e) => handleShopChange('shopAddress', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Company Name</label>
                  <Input
                    value={shop.companyName}
                    onChange={(e) => handleShopChange('companyName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Company Address</label>
                  <Textarea
                    value={shop.companyAddress}
                    onChange={(e) => handleShopChange('companyAddress', e.target.value)}
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-2">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm mb-1">Phone</label>
                    <Input
                      value={shop.contact.tel}
                      onChange={(e) => handleShopChange('contact.tel', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1">Email</label>
                    <Input
                      type="email"
                      value={shop.contact.email}
                      onChange={(e) => handleShopChange('contact.email', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-1">LINE ID</label>
                    <Input
                      value={shop.contact.lineId}
                      onChange={(e) => handleShopChange('contact.lineId', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <Button onClick={handleSaveShop} className="mt-4">
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Device Types */}
        <TabsContent value="devices" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Device Types (Master Data)</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Add New Device Form */}
              <div className="mb-6 p-4 border rounded-lg bg-muted/30">
                <h3 className="font-medium mb-3">Add New Device</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <select
                    className="p-2 border rounded"
                    value={newDevice.category}
                    onChange={(e) =>
                      setNewDevice({ ...newDevice, category: e.target.value as DeviceCategory })
                    }
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Input
                    placeholder="Brand (optional)"
                    value={newDevice.brand}
                    onChange={(e) => setNewDevice({ ...newDevice, brand: e.target.value })}
                  />
                  <Input
                    placeholder="Model *"
                    value={newDevice.model}
                    onChange={(e) => setNewDevice({ ...newDevice, model: e.target.value })}
                  />
                  <Button onClick={handleAddDevice} disabled={!newDevice.model.trim()}>
                    Add
                  </Button>
                </div>
              </div>

              {/* Device List Table */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Brand</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {devices.map((device) => (
                    <TableRow key={device.id}>
                      <TableCell>{device.category}</TableCell>
                      <TableCell>{device.brand || '-'}</TableCell>
                      <TableCell>{device.model}</TableCell>
                      <TableCell>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteDevice(device.id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}