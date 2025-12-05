import React, { useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileText, CheckCircle, AlertCircle, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function Import() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const queryClient = useQueryClient();

  const createItemsMutation = useMutation({
    mutationFn: (items) => base44.entities.Item.bulkCreate(items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'text/csv' || droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile);
        setResult(null);
      } else {
        alert('Please upload a CSV file');
      }
    }
  }, []);

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setImporting(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      const schema = await base44.entities.Item.schema();
      const extractResult = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: schema
            }
          }
        }
      });

      if (extractResult.status === 'success' && extractResult.output?.items) {
        const items = extractResult.output.items;
        await createItemsMutation.mutateAsync(items);
        
        setResult({
          success: true,
          imported: items.length,
          items: items
        });
      } else {
        setResult({
          success: false,
          error: extractResult.details || 'Failed to extract data from file'
        });
      }
    } catch (error) {
      setResult({
        success: false,
        error: error.message || 'An error occurred during import'
      });
    }
    setImporting(false);
  };

  const downloadTemplate = () => {
    const template = `sku,name,description,barcode,category,cost,price,unit,on_hand,reorder_point,reorder_qty,lead_time_days,min_order_qty,preferred_vendor
KEY-001,Brass Key,Standard house key,123456789,keys,0.50,2.50,each,100,20,50,7,10,ABC Supply
LOCK-002,Deadbolt Lock,Heavy duty deadbolt,987654321,locks,15.00,45.00,each,25,5,20,14,5,XYZ Hardware`;

    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'inventory-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            Import Items
          </h1>
          <p className="text-slate-600">Upload a CSV file to bulk import your inventory</p>
        </motion.div>

        <div className="space-y-6">
          <Card className="border-none shadow-lg">
            <CardHeader className="border-b bg-white">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                CSV Import
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="mb-6">
                <Button
                  variant="outline"
                  onClick={downloadTemplate}
                  className="mb-2"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV Template
                </Button>
                <p className="text-sm text-slate-600">
                  Download the template to see the required format and column headers
                </p>
              </div>

              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              >
                <Upload className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                <p className="text-lg font-medium text-slate-900 mb-2">
                  {file ? file.name : 'Drop your CSV file here'}
                </p>
                <p className="text-sm text-slate-600 mb-4">
                  or click to browse
                </p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileInput}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload">
                  <Button asChild variant="outline">
                    <span>Choose File</span>
                  </Button>
                </label>
              </div>

              {file && !result && (
                <div className="mt-6">
                  <Button
                    onClick={handleImport}
                    disabled={importing}
                    className="w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600"
                    size="lg"
                  >
                    {importing ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5 mr-2" />
                        Import Items
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Alert variant={result.success ? "default" : "destructive"} className="shadow-lg">
                {result.success ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <AlertDescription>
                  {result.success ? (
                    <>
                      <p className="font-semibold mb-2">Import Successful!</p>
                      <p>Successfully imported {result.imported} items.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold mb-2">Import Failed</p>
                      <p>{result.error}</p>
                    </>
                  )}
                </AlertDescription>
              </Alert>

              {result.success && (
                <Card className="border-none shadow-lg mt-4">
                  <CardHeader>
                    <CardTitle>Imported Items Preview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {result.items.slice(0, 10).map((item, index) => (
                        <div key={index} className="p-3 bg-slate-50 rounded-lg">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-slate-600">SKU: {item.sku}</p>
                        </div>
                      ))}
                      {result.items.length > 10 && (
                        <p className="text-sm text-slate-500 text-center pt-2">
                          + {result.items.length - 10} more items
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}