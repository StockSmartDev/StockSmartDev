import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function ReorderSuggestions({ suggestions }) {
  const navigate = useNavigate();
  
  const groupedByVendor = suggestions.reduce((acc, item) => {
    const vendor = item.preferred_vendor || "Unknown Vendor";
    if (!acc[vendor]) acc[vendor] = [];
    acc[vendor].push(item);
    return acc;
  }, {});

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Card className="border-none shadow-lg">
        <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-teal-50">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
              Reorder Suggestions
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate(createPageUrl("Reorder"))}
            >
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {Object.keys(groupedByVendor).length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>No reorder needed right now</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {Object.entries(groupedByVendor).slice(0, 3).map(([vendor, items], vendorIndex) => (
                <motion.div
                  key={vendor}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: vendorIndex * 0.1 }}
                  className="p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-slate-900">{vendor}</h4>
                    <Badge variant="secondary">
                      {items.length} items
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {items.slice(0, 2).map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-slate-600">{item.name}</span>
                        <span className="font-medium text-slate-900">
                          Order {item.reorder_qty}
                        </span>
                      </div>
                    ))}
                    {items.length > 2 && (
                      <p className="text-xs text-slate-500">
                        +{items.length - 2} more items
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}