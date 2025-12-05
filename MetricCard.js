import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { motion } from "framer-motion";

export default function MetricCard({ title, value, subtitle, icon: Icon, trend, trendUp, bgGradient, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="relative overflow-hidden border-none shadow-lg hover:shadow-xl transition-all duration-300">
        <div className={`absolute top-0 right-0 w-32 h-32 transform translate-x-8 -translate-y-8 ${bgGradient} rounded-full opacity-20`} />
        <CardHeader className="p-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-600 mb-2">{title}</p>
              <CardTitle className="text-3xl lg:text-4xl font-bold text-slate-900">
                {value}
              </CardTitle>
              {subtitle && (
                <p className="text-sm text-slate-500 mt-2">{subtitle}</p>
              )}
            </div>
            <div className={`p-3 rounded-xl ${bgGradient} bg-opacity-20`}>
              <Icon className={`w-6 h-6 ${bgGradient.replace('bg-', 'text-').replace('-500', '-600')}`} />
            </div>
          </div>
          {trend && (
            <div className="flex items-center mt-4">
              {trendUp ? (
                <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1 text-red-500" />
              )}
              <span className={`text-sm font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
                {trend}
              </span>
            </div>
          )}
        </CardHeader>
      </Card>
    </motion.div>
  );
}