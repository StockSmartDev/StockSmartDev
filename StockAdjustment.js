import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Minus, Package } from "lucide-react";

export default function StockAdjustment({ item, isOpen, onClose, onSave }) {
  const [type, setType] = useState('adjustment');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = parseInt(quantity);
    if (!qty || qty === 0) return;

    onSave({
      item_id: item.id,
      type,
      quantity: qty,
      previous_qty: item.on_hand,
      new_qty: type === 'count' ? qty : item.on_hand + qty,
      notes,
      timestamp: new Date().toISOString(),
    });

    setQuantity('');
    setNotes('');
    onClose();
  };

  const quickAdjust = (amount) => {
    setQuantity(Math.abs(amount).toString());
    setType(amount > 0 ? 'receipt' : 'sale');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Adjust Stock - {item?.name}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">Current Stock</p>
            <p className="text-3xl font-bold text-slate-900">{item?.on_hand || 0}</p>
            <p className="text-xs text-slate-500">SKU: {item?.sku}</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => quickAdjust(-1)}
              className="flex items-center justify-center gap-1"
            >
              <Minus className="w-4 h-4" />
              Sell 1
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => quickAdjust(1)}
              className="flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Add 1
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setType('count')}
              className="flex items-center justify-center gap-1"
            >
              <Package className="w-4 h-4" />
              Count
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Transaction Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sale">Sale (Remove)</SelectItem>
                <SelectItem value="receipt">Receipt (Add)</SelectItem>
                <SelectItem value="adjustment">Adjustment</SelectItem>
                <SelectItem value="count">Physical Count</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">
              {type === 'count' ? 'New Total' : 'Quantity'}
            </Label>
            <Input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder={type === 'count' ? 'Enter actual count' : 'Enter quantity'}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this transaction"
              className="h-20"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              Save Transaction
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}