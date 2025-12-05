import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Scan, Package, Edit, Plus } from "lucide-react";
import { motion } from "framer-motion";

import BarcodeScanner from "../components/inventory/BarcodeScanner";
import StockAdjustment from "../components/inventory/StockAdjustment";

export default function Inventory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [adjustmentItem, setAdjustmentItem] = useState(null);
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: () => base44.entities.Item.list('-updated_date'),
  });

  const createStockEventMutation = useMutation({
    mutationFn: (data) => base44.entities.StockEvent.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stockEvents'] });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Item.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });

  const filteredItems = items.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.name?.toLowerCase().includes(query) ||
      item.sku?.toLowerCase().includes(query) ||
      item.barcode?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query)
    );
  });

  const handleBarcodeScan = (barcode) => {
    const item = items.find(i => i.barcode === barcode || i.sku === barcode);
    if (item) {
      setAdjustmentItem(item);
    } else {
      alert(`No item found with barcode: ${barcode}`);
    }
  };

  const handleStockAdjustment = async (eventData) => {
    await createStockEventMutation.mutateAsync(eventData);
    await updateItemMutation.mutateAsync({
      id: eventData.item_id,
      data: {
        on_hand: eventData.new_qty,
        last_counted: new Date().toISOString(),
      },
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      hardware: 'bg-blue-100 text-blue-800',
      tools: 'bg-orange-100 text-orange-800',
      keys: 'bg-yellow-100 text-yellow-800',
      locks: 'bg-purple-100 text-purple-800',
      electronics: 'bg-teal-100 text-teal-800',
      supplies: 'bg-green-100 text-green-800',
      other: 'bg-gray-100 text-gray-800',
    };
    return colors[category] || colors.other;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            Inventory Management
          </h1>
          <p className="text-slate-600">Search, scan, and manage your stock</p>
        </motion.div>

        <Card className="border-none shadow-lg mb-6">
          <CardHeader className="border-b bg-white">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  placeholder="Search by name, SKU, barcode, or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 text-lg"
                />
              </div>
              <Button
                onClick={() => setScannerOpen(true)}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600"
              >
                <Scan className="w-5 h-5 mr-2" />
                Scan Barcode
              </Button>
            </div>
          </CardHeader>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader className="border-b bg-white">
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Items ({filteredItems.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
                <p className="mt-4 text-slate-600">Loading inventory...</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Package className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-lg font-medium mb-2">No items found</p>
                <p>Try adjusting your search or add new items</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>SKU</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">On Hand</TableHead>
                      <TableHead className="text-right">Reorder Point</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item, index) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.02 }}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-slate-900">{item.name}</p>
                            {item.barcode && (
                              <p className="text-xs text-slate-500">Barcode: {item.barcode}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={getCategoryColor(item.category)}>
                            {item.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`font-semibold ${
                            item.on_hand <= item.reorder_point ? 'text-orange-600' : 'text-slate-900'
                          }`}>
                            {item.on_hand}
                          </span>
                        </TableCell>
                        <TableCell className="text-right text-slate-600">
                          {item.reorder_point}
                        </TableCell>
                        <TableCell>
                          {item.on_hand <= item.reorder_point ? (
                            <Badge variant="destructive">Low Stock</Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              In Stock
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ${((item.on_hand || 0) * (item.cost || 0)).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAdjustmentItem(item)}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Adjust
                          </Button>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <BarcodeScanner
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleBarcodeScan}
      />

      {adjustmentItem && (
        <StockAdjustment
          item={adjustmentItem}
          isOpen={!!adjustmentItem}
          onClose={() => setAdjustmentItem(null)}
          onSave={handleStockAdjustment}
        />
      )}
    </div>
  );
}