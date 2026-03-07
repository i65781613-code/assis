import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSettingsSchema, type InsertSettings } from "@shared/schema";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { Settings as SettingsIcon, Save } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export function SettingsDialog() {
  const [open, setOpen] = useState(false);
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const form = useForm<InsertSettings>({
    resolver: zodResolver(insertSettingsSchema.partial()),
    defaultValues: {
      apiKey: "",
      apiUrl: "",
      systemPrompt: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        apiKey: settings.apiKey,
        apiUrl: settings.apiUrl,
        systemPrompt: settings.systemPrompt,
        isActive: settings.isActive,
      });
    }
  }, [settings, form]);

  const onSubmit = (data: InsertSettings) => {
    updateSettings.mutate(data, {
      onSuccess: () => setOpen(false)
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 shadow-sm bg-white/80 hover:bg-white text-slate-700">
          <SettingsIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Настройки</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] border-slate-200 shadow-2xl bg-white/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-slate-800">Настройки Ассистента</DialogTitle>
          <DialogDescription className="text-slate-500">
            Настройте подключение к API и поведение OSINT-эксперта.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-slate-500">Загрузка настроек...</div>
        ) : (
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey" className="text-slate-700 font-semibold">API Ключ</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="sk-..."
                {...form.register("apiKey")}
                className="bg-slate-50 border-slate-200 focus-visible:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apiUrl" className="text-slate-700 font-semibold">URL API</Label>
              <Input
                id="apiUrl"
                placeholder="https://api.openai.com/v1"
                {...form.register("apiUrl")}
                className="bg-slate-50 border-slate-200 focus-visible:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="systemPrompt" className="text-slate-700 font-semibold">Системный Промпт</Label>
              <Textarea
                id="systemPrompt"
                rows={4}
                placeholder="Вы - эксперт по OSINT ресурсам..."
                {...form.register("systemPrompt")}
                className="resize-none bg-slate-50 border-slate-200 focus-visible:ring-primary/20"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="space-y-0.5">
                <Label htmlFor="isActive" className="text-slate-800 font-bold">Активность Бота</Label>
                <p className="text-sm text-slate-500">Включить или отключить ответы ассистента.</p>
              </div>
              <Switch
                id="isActive"
                checked={form.watch("isActive")}
                onCheckedChange={(val) => form.setValue("isActive", val)}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
              disabled={updateSettings.isPending}
            >
              {updateSettings.isPending ? "Сохранение..." : (
                <>
                  <Save className="w-5 h-5 mr-2" /> Сохранить
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
