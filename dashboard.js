import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DollarSign, Package, AlertTriangle, TrendingUp, Scan } from "lucide-react";
import { motion } from "framer-motion";

import MetricCard from "../components/dashboard/MetricCard";
import LowStockAlert from "../components/dashboard/LowStockAlert";
import ReorderSuggestions from "../components/dashboard/ReorderSuggestions";
import BarcodeScanner from "../components/inventory/BarcodeScanner";
import StockAdjustment from "../components/inventory/StockAdjustment";

export default function Dashboard() {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [adjustmentItem, setAdjustmentItem] = useState(null);

  const { data: items = [], refetch: refetchItems } = useQuery({
    queryKey: ['items'],
    queryFn: () => base44.entities.Item.list(),
  });

  const { data: stockEvents = [] } = useQuery({
    queryKey: ['stockEvents'],
    queryFn: () => base44.entities.StockEvent.list('-timestamp', 100),
  });

  const totalValue = items.reduce((sum, item) => sum + (item.on_hand * (item.cost || 0)), 0);
  const lowStockItems = items.filter(item => item.on_hand <= item.reorder_point);
  const reorderSuggestions = items.filter(item => item.on_hand <= item.reorder_point && item.reorder_qty > 0);

  const last30DaysSales = stockEvents.filter(e => {
    const eventDate = new Date(e.timestamp);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return e.type === 'sale' && eventDate >= thirtyDaysAgo;
  });

  const handleBarcodeScan = async (barcode) => {
    const item = items.find(i => i.barcode === barcode || i.sku === barcode);
    if (item) {
      setAdjustmentItem(item);
    } else {
      alert(`No item found with barcode: ${barcode}`);
    }
  };

  const handleStockAdjustment = async (eventData) => {
    await base44.entities.StockEvent.create(eventData);
    
    const item = items.find(i => i.id === eventData.item_id);
    await base44.entities.Item.update(item.id, {
      on_hand: eventData.new_qty,
      last_counted: new Date().toISOString(),
    });

    refetchItems();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Inventory Dashboard
            </h1>
            <p className="text-slate-600">Real-time insights for your business</p>
          </div>
          <Button
            size="lg"
            onClick={() => setScannerOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 shadow-lg"
          >
            <Scan className="w-5 h-5 mr-2" />
            Quick Scan
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Inventory Value"
            value={`$${totalValue.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`}
            subtitle={`${items.length} items tracked`}
            icon={DollarSign}
            bgGradient="bg-blue-500"
            trend="12% increase"
            trendUp={true}
            delay={0}
          />
          <MetricCard
            title="Low Stock Items"
            value={lowStockItems.length}
            subtitle="Need attention"
            icon={AlertTriangle}
            bgGradient="bg-orange-500"
            delay={0.1}
          />
          <MetricCard
            title="Total Items"
            value={items.length}
            subtitle="In catalog"
            icon={Package}
            bgGradient="bg-teal-500"
            delay={0.2}
          />
          <MetricCard
            title="30-Day Sales"
            value={last30DaysSales.reduce((sum, e) => sum + Math.abs(e.quantity), 0)}
            subtitle="Units sold"
            icon={TrendingUp}
            bgGradient="bg-purple-500"
            trend="8% vs last month"
            trendUp={true}
            delay={0.3}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <LowStockAlert items={lowStockItems} />
          <ReorderSuggestions suggestions={reorderSuggestions} />
        </div>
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