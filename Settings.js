import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Download, HelpCircle, Mail, Phone, LogOut } from "lucide-react";
import { motion } from "framer-motion";

export default function SettingsPage() {
  const handleExport = async () => {
    const items = await base44.entities.Item.list();
    
    const headers = ['SKU', 'Name', 'Description', 'Barcode', 'Category', 'Cost', 'Price', 'Unit', 'On Hand', 'Reorder Point', 'Reorder Qty', 'Lead Time Days', 'Min Order Qty', 'Preferred Vendor'];
    const rows = items.map(item => [
      item.sku,
      item.name,
      item.description || '',
      item.barcode || '',
      item.category,
      item.cost || 0,
      item.price || 0,
      item.unit,
      item.on_hand,
      item.reorder_point,
      item.reorder_qty,
      item.lead_time_days,
      item.min_order_qty,
      item.preferred_vendor || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inventory-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Settings
          </h1>
          <p className="text-slate-600">Manage your account and app preferences</p>
        </motion.div>

        <div className="space-y-6">
          <Card className="border-none shadow-lg">
            <CardHeader className="border-b bg-white">
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                Data Export
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-slate-600 mb-4">
                Export your complete inventory to CSV format
              </p>
              <Button onClick={handleExport} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export All Items to CSV
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="border-b bg-white">
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Help & Support
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold text-slate-900 mb-2">Getting Started</h4>
                <p className="text-slate-600 text-sm mb-3">
                  New to StockSmart? Start by importing your inventory using the Import page, or add items manually through the Inventory page.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-slate-900 mb-2">Contact Support</h4>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <Mail className="w-4 h-4 mr-2" />
                    support@stocksmart.app
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Phone className="w-4 h-4 mr-2" />
                    (555) 123-4567
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader className="border-b bg-white">
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Account
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Button 
                onClick={handleLogout} 
                variant="outline"
                className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </CardContent>
          </Card>

          <div className="text-center text-sm text-slate-500 pt-4">
            StockSmart v1.0.0 • Built with base44
          </div>
        </div>
      </div>
    </div>
  );
}