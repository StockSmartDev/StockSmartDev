import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Building2, Package, Download, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Reorder() {
  const [expandedVendors, setExpandedVendors] = useState({});
  const [quantities, setQuantities] = useState({});

  const { data: items = [] } = useQuery({
    queryKey: ['items'],
    queryFn: () => base44.entities.Item.list(),
  });

  const reorderItems = items.filter(item => item.on_hand <= item.reorder_point && item.reorder_qty > 0);

  const groupedByVendor = reorderItems.reduce((acc, item) => {
    const vendor = item.preferred_vendor || "Unknown Vendor";
    if (!acc[vendor]) acc[vendor] = [];
    acc[vendor].push(item);
    return acc;
  }, {});

  const toggleVendor = (vendor) => {
    setExpandedVendors(prev => ({
      ...prev,
      [vendor]: !prev[vendor]
    }));
  };

  const updateQuantity = (itemId, qty) => {
    setQuantities(prev => ({
      ...prev,
      [itemId]: parseInt(qty) || 0
    }));
  };

  const getOrderQuantity = (item) => {
    return quantities[item.id] || item.reorder_qty;
  };

  const calculateVendorTotal = (items) => {
    return items.reduce((sum, item) => {
      const qty = getOrderQuantity(item);
      return sum + (qty * (item.cost || 0));
    }, 0);
  };

  const calculateGrandTotal = () => {
    return reorderItems.reduce((sum, item) => {
      const qty = getOrderQuantity(item);
      return sum + (qty * (item.cost || 0));
    }, 0);
  };

  const exportToCSV = () => {
    const headers = ['Vendor', 'SKU', 'Name', 'Current Stock', 'Order Quantity', 'Unit Cost', 'Total Cost'];
    const rows = reorderItems.map(item => {
      const qty = getOrderQuantity(item);
      return [
        item.preferred_vendor || 'Unknown',
        item.sku,
        item.name,
        item.on_hand,
        qty,
        item.cost || 0,
        (qty * (item.cost || 0)).toFixed(2)
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reorder-list-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                Reorder Suggestions
              </h1>
              <p className="text-slate-600">Items below reorder point, grouped by vendor</p>
            </div>
            <Button
              onClick={exportToCSV}
              disabled={reorderItems.length === 0}
              className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600"
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </motion.div>

        {reorderItems.length === 0 ? (
          <Card className="border-none shadow-lg">
            <CardContent className="p-12 text-center">
              <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                All Items Well Stocked
              </h3>
              <p className="text-slate-600">
                No items are currently below their reorder point
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedByVendor).map(([vendor, vendorItems], vendorIndex) => (
              <motion.div
                key={vendor}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: vendorIndex * 0.1 }}
              >
                <Card className="border-none shadow-lg overflow-hidden">
                  <CardHeader
                    className="cursor-pointer hover:bg-slate-50 transition-colors bg-gradient-to-r from-blue-50 to-teal-50"
                    onClick={() => toggleVendor(vendor)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-xl">{vendor}</CardTitle>
                          <p className="text-sm text-slate-600">
                            {vendorItems.length} items • Total: ${calculateVendorTotal(vendorItems).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      {expandedVendors[vendor] ? (
                        <ChevronUp className="w-5 h-5 text-slate-600" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-600" />
                      )}
                    </div>
                  </CardHeader>

                  <AnimatePresence>
                    {expandedVendors[vendor] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <CardContent className="p-0">
                          <div className="divide-y divide-slate-100">
                            {vendorItems.map((item) => (
                              <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                  <div className="flex-1">
                                    <div className="flex items-start gap-3">
                                      <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Package className="w-6 h-6 text-slate-600" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-slate-900">{item.name}</p>
                                        <p className="text-sm text-slate-500">SKU: {item.sku}</p>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                          <Badge variant="outline" className="text-xs">
                                            On hand: {item.on_hand}
                                          </Badge>
                                          <Badge variant="outline" className="text-xs">
                                            Reorder at: {item.reorder_point}
                                          </Badge>
                                          <Badge variant="outline" className="text-xs">
                                            Lead time: {item.lead_time_days} days
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-4">
                                    <div className="text-right">
                                      <p className="text-sm text-slate-600">Unit Cost</p>
                                      <p className="font-semibold text-slate-900">
                                        ${(item.cost || 0).toFixed(2)}
                                      </p>
                                    </div>

                                    <div>
                                      <p className="text-sm text-slate-600 mb-1">Order Qty</p>
                                      <Input
                                        type="number"
                                        min={item.min_order_qty || 1}
                                        value={getOrderQuantity(item)}
                                        onChange={(e) => updateQuantity(item.id, e.target.value)}
                                        className="w-24 text-center"
                                      />
                                    </div>

                                    <div className="text-right">
                                      <p className="text-sm text-slate-600">Subtotal</p>
                                      <p className="font-bold text-lg text-blue-600">
                                        ${(getOrderQuantity(item) * (item.cost || 0)).toFixed(2)}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            ))}

            <Card className="border-none shadow-lg bg-gradient-to-r from-blue-600 to-teal-500 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 mb-1">Total Purchase Order Value</p>
                    <p className="text-4xl font-bold">${calculateGrandTotal().toFixed(2)}</p>
                    <p className="text-sm text-blue-100 mt-2">
                      {reorderItems.length} items from {Object.keys(groupedByVendor).length} vendors
                    </p>
                  </div>
                  <ShoppingCart className="w-16 h-16 text-blue-200" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}